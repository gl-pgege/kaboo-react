import { useCallback, useMemo } from "react";
import {
  CopilotChatMessageView,
  CopilotChatAssistantMessage,
  CopilotChatUserMessage,
  useCopilotKit,
  useCopilotChatConfiguration,
  type CopilotChatMessageViewProps,
} from "@copilotkit/react-core/v2";
import { useActivity } from "../hooks/useActivity";
import { AgentCard } from "../components/AgentCard";
import { chatRootGroups, groupRuns, groupTurnKey, type GroupEntry } from "../utils/groups";
import { useMessageMeta } from "../context/MessageMeta";
import { TurnBindingProvider } from "../context/TurnBinding";
import { useKabooSlots, type KabooSlots } from "../context/KabooSlots";
import { KabooAssistantMessage } from "./KabooAssistantMessage";
import { KabooUserMessage } from "./KabooUserMessage";
import { KabooMessageList, VIRTUALIZE_AFTER } from "./KabooMessageList";
import { requestToolTest } from "../requests/openRequests";
import { runErrorMessage } from "./runErrors";
import type { RunError, StreamGroup } from "../types";

/** Props for {@link KabooMessageView}: CopilotKit's message-view props plus per-view slot overrides. */
export interface KabooMessageViewProps extends CopilotChatMessageViewProps {
  /**
   * Per-view {@link KabooSlots} overrides. Merged over the slots provided on
   * `KabooProvider`; individual keys win over the provider's.
   */
  slots?: KabooSlots;
  /**
   * Whether long threads are virtualized: `true` (the default) after
   * {@link VIRTUALIZE_AFTER} rows, `{ threshold }` after that many, `false`
   * never. Rows are keyed by message, so a card or notice added mid-list keeps
   * every row's height (see {@link KabooMessageList}).
   */
  virtualize?:
    | boolean
    | {
        /** Virtualize once the thread has more than this many rows. */
        threshold: number;
      };
}

type ChatMessage = NonNullable<CopilotChatMessageViewProps["messages"]>[number];

function visibleMessages(messages: ChatMessage[], isRequestTool: (name: string) => boolean): ChatMessage[] {
  const out: ChatMessage[] = [];
  const answered = new Set(messages.flatMap((m) => (m.role === "tool" ? [m.toolCallId] : [])));
  for (const m of messages) {
    // A sub-agent's messages render inside its card; only the requests it still
    // waits on come into the transcript, and the answered ones stay in its card.
    if ((m as { subagentRunId?: string }).subagentRunId) {
      if (m.role !== "assistant") continue;
      const calls = (m.toolCalls ?? []).filter((call) => isRequestTool(call.function.name) && !answered.has(call.id));
      if (calls.length > 0) out.push({ ...m, content: "", toolCalls: calls });
      continue;
    }
    if (m.role !== "reasoning") {
      out.push(m);
      continue;
    }
    if (!m.content?.trim()) continue;
    const prev = out[out.length - 1];
    if (prev?.role === "reasoning") {
      out[out.length - 1] = { ...prev, content: `${prev.content}\n\n${m.content}` };
    } else {
      out.push(m);
    }
  }
  return out;
}

function withRunErrors(
  messages: ChatMessage[],
  errors: Record<string, RunError> | undefined,
  runOf: (messageId: string) => string | undefined,
): ChatMessage[] {
  if (!errors) return messages;
  const lastOfRun = new Map<string, number>();
  messages.forEach((m, index) => {
    const runId = m.id ? runOf(m.id) : undefined;
    if (runId && errors[runId]) lastOfRun.set(runId, index);
  });
  if (lastOfRun.size === 0) return messages;
  const notices = new Map<number, ChatMessage[]>();
  for (const [runId, index] of lastOfRun) {
    notices.set(index, [...(notices.get(index) ?? []), runErrorMessage(runId, errors[runId]) as ChatMessage]);
  }
  return messages.flatMap((m, index) => [m, ...(notices.get(index) ?? [])]);
}

function bindTurns(
  messages: ChatMessage[],
  groups: Record<string, StreamGroup>,
  runOf: (messageId: string) => string | undefined,
  streamRunOf: (messageId: string) => string | undefined,
) {
  const roots = chatRootGroups(groups);

  // Bucket this turn's member cards by their stable turn key, and map each
  // AG-UI run to its turn key so a reply (whose run may be the post-resume
  // one) resolves to the whole turn — not just its chat_output member.
  const rootsByTurn = new Map<string, GroupEntry[]>();
  for (const entry of roots) {
    const key = groupTurnKey(entry[1]);
    if (!key) continue;
    const bucket = rootsByTurn.get(key);
    if (bucket) bucket.push(entry);
    else rootsByTurn.set(key, [entry]);
  }
  const runToTurn = new Map<string, string>();
  for (const g of Object.values(groups)) {
    const key = groupTurnKey(g);
    if (!key) continue;
    for (const run of groupRuns(g)) runToTurn.set(run, key);
  }

  // Resolve each assistant reply → its run → its turn's roots. A turn
  // whose reply hasn't streamed yet stays unbound and renders live below.
  const rootsByMessageId = new Map<string, GroupEntry[]>();
  const boundTurns = new Set<string>();
  // The LAST assistant message of each turn, in transcript order — the
  // anchor for the turn footer slot and `useTurnGroups`.
  const lastMessageOfTurn = new Map<string, string>();
  const runsOfTurn = new Map<string, Set<string>>();
  let userTurn: string | undefined;
  for (const m of messages) {
    if (m.role === "user") userTurn = undefined;
    if (m.role !== "assistant" || !m.id) continue;
    const runId = runOf(m.id);
    if (!runId) continue;
    const key = userTurn ?? runToTurn.get(runId) ?? runId;
    userTurn = key;
    lastMessageOfTurn.set(key, m.id);
    runsOfTurn.set(key, (runsOfTurn.get(key) ?? new Set()).add(runId));
    const turnRoots = rootsByTurn.get(key);
    if (turnRoots) {
      rootsByMessageId.set(m.id, turnRoots);
      boundTurns.add(key);
    }
  }

  // Every group of the turn (roots AND nested members), keyed by the
  // turn's final assistant message, so end-of-turn surfaces can see
  // structured outputs regardless of how deep the producing agent sat.
  const turnGroupsByMessageId = new Map<string, GroupEntry[]>();
  const turnRunsByMessageId = new Map<string, string[]>();
  for (const [key, messageId] of lastMessageOfTurn) {
    const entries = Object.entries(groups).filter(([, g]) => groupTurnKey(g) === key) as GroupEntry[];
    if (entries.length > 0) turnGroupsByMessageId.set(messageId, entries);
    const runs = new Set([...entries.flatMap(([, g]) => groupRuns(g)), ...(runsOfTurn.get(key) ?? [])]);
    turnRunsByMessageId.set(messageId, [...runs]);
  }

  const pending = roots.filter(([, g]) => {
    const key = groupTurnKey(g);
    return !key || !boundTurns.has(key);
  });

  const lastUser = messages.filter((m) => m.role === "user").pop();
  const currentRunId = lastUser?.id ? streamRunOf(lastUser.id) : undefined;
  const currentTurn = currentRunId ? (runToTurn.get(currentRunId) ?? currentRunId) : undefined;
  const visibleGroups = Object.values(groups).filter((g) => !g.inlineChatOwner);
  const runStarted = currentTurn
    ? visibleGroups.some((g) => groupTurnKey(g) === currentTurn)
    : visibleGroups.some((g) => g.status === "active");

  return {
    binding: { rootsByMessageId, turnGroupsByMessageId, turnRunsByMessageId },
    pending,
    runStarted,
  };
}

const NoCursor = () => null;

function KabooMessageViewImpl({ slots: slotOverrides, virtualize = true, ...props }: KabooMessageViewProps) {
  const { groups, errorByRun } = useActivity();
  const { copilotkit } = useCopilotKit();
  const messageMeta = useMessageMeta();
  const config = useCopilotChatConfiguration();
  const contextSlots = useKabooSlots();
  const slots = { ...contextSlots, ...slotOverrides };
  const agentId = config?.agentId;
  const threadId = config?.threadId;
  const streamRunOf = useCallback((messageId: string) => messageMeta[messageId]?.runId, [messageMeta]);
  // Prefer the run id recovered from the event stream: it is correct on
  // replay too, where CopilotKit's registry attributes every replayed message
  // to the synthetic connect run and the turn binding (inline cards, turn
  // footer) would silently come apart.
  const runOf = useCallback(
    (messageId: string) =>
      messageMeta[messageId]?.runId ??
      (agentId && threadId ? copilotkit.getRunIdForMessage(agentId, threadId, messageId) : undefined),
    [messageMeta, copilotkit, agentId, threadId],
  );
  const shown = useMemo(
    () => withRunErrors(visibleMessages(props.messages ?? [], requestToolTest(copilotkit, agentId)), errorByRun, runOf),
    [props.messages, copilotkit, agentId, errorByRun, runOf],
  );
  const { binding, pending, runStarted } = useMemo(
    () => bindTurns(shown, groups, runOf, streamRunOf),
    [shown, groups, runOf, streamRunOf],
  );
  const showStartIndicator = Boolean(props.isRunning) && !runStarted;
  const threshold = virtualize === false ? false : virtualize === true ? VIRTUALIZE_AFTER : virtualize.threshold;
  const StartIndicator = slots.runStartIndicator;

  return (
    <TurnBindingProvider value={binding}>
      <CopilotChatMessageView
        {...props}
        messages={shown}
        assistantMessage={KabooAssistantMessage as unknown as typeof CopilotChatAssistantMessage}
        userMessage={KabooUserMessage as unknown as typeof CopilotChatUserMessage}
        cursor={NoCursor as unknown as typeof CopilotChatMessageView.Cursor}
      >
        {({ messageElements, interruptElement }) => (
          <KabooMessageList
            elements={messageElements}
            interrupt={interruptElement}
            className={props.className}
            virtualize={threshold}
          />
        )}
      </CopilotChatMessageView>
      {pending.length > 0 && (
        <div className="kaboo-inline-cards">
          {pending.map(([groupId, group]) => (
            <AgentCard key={groupId} groupId={groupId} group={group} showChildren />
          ))}
        </div>
      )}
      {showStartIndicator && (StartIndicator ? <StartIndicator /> : <CopilotChatMessageView.Cursor />)}
    </TurnBindingProvider>
  );
}

/**
 * Drop-in replacement for `CopilotChat`'s `messageView` that renders swarm/graph
 * member cards **live, inside the chat, from the moment the first agent starts**
 * — not only once the final answer streams.
 *
 * Why this exists: cards attached purely to the assistant message
 * ({@link KabooAssistantMessage}) can't appear until an assistant bubble exists,
 * which for a swarm/graph is when the `chat_output` node streams — i.e. at the
 * very end. During the earlier nodes (planner, researcher, …) there is no
 * assistant message, so the chat would show only a spinner while real work is
 * happening.
 *
 * This view renders the normal message list (with {@link KabooAssistantMessage}
 * for settled turns) and, beneath it, an "in-progress" block for any run whose
 * activity groups have appeared but which has **no assistant bubble yet**. As
 * soon as the run's assistant message mounts, that run becomes "covered" and its
 * cards render inside the message instead — so there's a seamless hand-off with
 * no duplication.
 *
 * Reasoning messages with no text (thinking the model only signed or
 * encrypted) are dropped, and adjacent ones are merged into one, so a turn
 * shows one thought block per stretch of thinking instead of a row of empty
 * "Thought for a few seconds" headers. A run that failed gets a notice after
 * its last message, with the run's error, so a failed turn is never blank.
 *
 * CopilotKit renders the rows and {@link KabooMessageList} lays them out:
 * long threads are virtualized, keyed by message rather than position, so a
 * card or notice added mid-list never leaves rows overlapping (`virtualize`
 * sets the threshold or turns it off). Pass `groupMessages` or
 * `transformMessages` to reshape the rows.
 *
 * App-supplied {@link KabooSlots} (from `KabooProvider` or the `slots` prop)
 * plug in here: `runStartIndicator` replaces the bare cursor shown between
 * send and the current turn's first activity group, and `turnFooter` /
 * message footers render via {@link KabooAssistantMessage} /
 * {@link KabooUserMessage}.
 *
 * Wire it via the `messageView` slot of `CopilotChat`:
 *
 * @example
 * ```tsx
 * import { CopilotChat } from "@copilotkit/react-core/v2";
 * import { KabooMessageView } from "@pgege/kaboo-react/copilotkit";
 *
 * function Chat() {
 *   return <CopilotChat messageView={KabooMessageView} />;
 * }
 * ```
 */
export const KabooMessageView = Object.assign(KabooMessageViewImpl, {
  /**
   * The streaming cursor slot, re-exported from CopilotKit so `KabooMessageView`
   * is a drop-in `messageView` (the slot expects a component carrying `Cursor`).
   */
  Cursor: CopilotChatMessageView.Cursor,
});
