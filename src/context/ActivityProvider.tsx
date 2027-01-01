import { useState, useEffect, createContext, type ReactNode, type ReactElement } from "react";
import { useAgent } from "@copilotkit/react-core/v2";
import type { ActivityState, KabooEvent, MessageMeta, StreamGroup } from "../types";
import { EVENTS_DELIVERED_EVENT, MessageMetaContext, MESSAGE_META_EVENT } from "./MessageMeta";
import { foldSubagentEvent, newFoldMemory, type SubagentEvent } from "./subagentFold";

const EMPTY: ActivityState = { groups: {} };

/**
 * Settle any group a finished run left `"active"` to `"stopped"`, and its tools
 * still `"running"` to `"cancelled"`, so aborted or errored runs never leave
 * cards or tool rows spinning forever. Identity is preserved when nothing was
 * active, avoiding a render.
 */
function settleActiveGroups(state: ActivityState, endedAt = Date.now()): ActivityState {
  let changed = false;
  const groups: Record<string, StreamGroup> = {};
  for (const [id, g] of Object.entries(state.groups)) {
    if (g.status === "active") {
      const tools = g.tools?.some((t) => t.status === "running")
        ? g.tools.map((t) => (t.status === "running" ? { ...t, status: "cancelled" as const, endedAt } : t))
        : g.tools;
      groups[id] = { ...g, status: "stopped", tools };
      changed = true;
    } else {
      groups[id] = g;
    }
  }
  return changed ? { ...state, groups } : state;
}

/**
 * A map of custom renderers for structured agent output, keyed by the output
 * schema name. When a group carries `structuredOutput` and a matching
 * `outputSchemaName`, its renderer is used instead of the default JSON view.
 *
 * @example
 * ```tsx
 * import type { StructuredRenderers } from "@pgege/kaboo-react";
 *
 * const renderers: StructuredRenderers = {
 *   WeatherReport: (data) => <div>{String(data.summary)}</div>,
 * };
 * ```
 */
export type StructuredRenderers = Record<string, (data: Record<string, unknown>) => ReactElement>;

/** React context carrying the sub-agent groups; read it via {@link useActivity}. */
export const ActivityContext = createContext<ActivityState>(EMPTY);
/** React context carrying the {@link StructuredRenderers} map for structured output. */
export const StructuredRenderersContext = createContext<StructuredRenderers>({});

/** Props for {@link KabooActivityProvider}. */
export interface KabooActivityProviderProps {
  /**
   * CopilotKit agent id whose run stream to read. Omit to use the provider's
   * default agent. Agent and thread scoping come from CopilotKit.
   */
  agentId?: string;
  /** Renderers for structured agent outputs, keyed by output schema name. */
  structuredRenderers?: StructuredRenderers;
  /**
   * The shortest interval, in milliseconds, between two activity updates while
   * events stream; updates within it are coalesced into the next one. `0`
   * (the default) updates on every event.
   */
  throttleMs?: number;
  /** The subtree that reads activity via {@link useActivity}. */
  children: ReactNode;
}

/**
 * Builds the sub-agent groups the cards render from the AG-UI run stream: each
 * `SUBAGENT_STARTED` opens a group, the events tagged with its `subagentRunId`
 * fill its timeline, and `SUBAGENT_FINISHED` or `SUBAGENT_ERROR` settles it.
 * The same fold runs live and on replay.
 *
 * Included automatically by {@link KabooProvider}; mount it yourself only when
 * composing providers by hand under an existing `<CopilotKit>`.
 *
 * @example
 * ```tsx
 * import { KabooActivityProvider, ActivityPanel } from "@pgege/kaboo-react";
 *
 * function Activity({ agent }: { agent: string }) {
 *   return (
 *     <KabooActivityProvider agentId={agent}>
 *       <ActivityPanel />
 *     </KabooActivityProvider>
 *   );
 * }
 * ```
 */
export function KabooActivityProvider({ agentId, structuredRenderers, throttleMs = 0, children }: KabooActivityProviderProps) {
  const { agent } = useAgent({ ...(agentId ? { agentId } : {}), updates: [] });
  const [state, setState] = useState<ActivityState>(EMPTY);
  const [messageMeta, setMessageMeta] = useState<Record<string, MessageMeta>>({});

  useEffect(() => {
    if (!agent) return;
    setState(EMPTY);
    // The run enclosing the events currently streaming. Tracked from the
    // events themselves (not CopilotKit's request-scoped runId) so message
    // attribution is identical live and on replay, where one connect request
    // carries many historical runs.
    let currentRunId: string | undefined;
    const memory = newFoldMemory();
    const recordRunId = (messageId: string | undefined) => {
      const runId = currentRunId;
      if (!messageId || !runId) return;
      setMessageMeta((prev) =>
        prev[messageId]?.runId === runId
          ? prev
          : { ...prev, [messageId]: { ...prev[messageId], runId } },
      );
    };
    // Folded here, once per event, rather than in a state updater: the fold
    // keeps partial tool arguments between events, and an updater can run twice.
    let groups: ActivityState = EMPTY;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let pending = false;
    const flush = () => {
      timer = undefined;
      if (!pending) return;
      pending = false;
      setState(groups);
      timer = setTimeout(flush, throttleMs);
    };
    const apply = (next: ActivityState) => {
      if (next === groups) return;
      groups = next;
      if (throttleMs <= 0) {
        setState(next);
        return;
      }
      if (timer) {
        pending = true;
        return;
      }
      setState(next);
      timer = setTimeout(flush, throttleMs);
    };
    const { unsubscribe } = agent.subscribe({
      onEvent: ({ event }) => {
        apply(foldSubagentEvent(groups, event as unknown as SubagentEvent, memory));
      },
      onRunStartedEvent: ({ event }) => {
        currentRunId = (event as { runId?: string }).runId;
      },
      onToolCallStartEvent: ({ event }) => {
        recordRunId((event as { parentMessageId?: string }).parentMessageId);
      },
      onCustomEvent: ({ event }) => {
        if (event.name === EVENTS_DELIVERED_EVENT) {
          const delivered = event.value as { messageId?: string; events?: KabooEvent[] } | undefined;
          const messageId = delivered?.messageId;
          if (!messageId || !Array.isArray(delivered?.events)) return;
          setMessageMeta((prev) => ({ ...prev, [messageId]: { ...prev[messageId], deliveredEvents: delivered.events } }));
          return;
        }
        if (event.name !== MESSAGE_META_EVENT) return;
        const value = event.value as
          | { messageId?: string; createdAt?: number; references?: unknown[]; role?: string; events?: KabooEvent[] }
          | undefined;
        const messageId = value?.messageId;
        if (!messageId) return;
        recordRunId(messageId);
        setMessageMeta((prev) => ({
          ...prev,
          [messageId]: {
            ...prev[messageId],
            ...(typeof value?.createdAt === "number" ? { createdAt: value.createdAt } : {}),
            ...(Array.isArray(value?.references) ? { references: value.references } : {}),
            ...(typeof value?.role === "string" ? { role: value.role } : {}),
            ...(Array.isArray(value?.events) ? { events: value.events } : {}),
          },
        }));
      },
      onTextMessageStartEvent: ({ event }) => {
        const messageId = event.messageId;
        recordRunId(messageId);
        const timestamp = (event as { timestamp?: number }).timestamp;
        if (typeof timestamp !== "number" || !messageId) return;
        setMessageMeta((prev) =>
          prev[messageId]?.createdAt != null
            ? prev
            : { ...prev, [messageId]: { ...prev[messageId], createdAt: timestamp } },
        );
      },
      // A run that ends while groups are still "active" was aborted or errored
      // (a clean finish settles every group via its final snapshot first) — so
      // settle the stragglers instead of letting them spin forever. A finish
      // with outcome "interrupt" is a HITL pause: the run resumes, so active
      // groups there are genuinely still working.
      onRunFinishedEvent: (params) => {
        if ("outcome" in params && params.outcome === "interrupt") return;
        apply(settleActiveGroups(groups, params.event?.timestamp));
      },
      onRunErrorEvent: ({ event }) => apply(settleActiveGroups(groups, event?.timestamp)),
      onRunFailed: () => apply(settleActiveGroups(groups)),
    });
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [agent, throttleMs]);

  return (
    <ActivityContext.Provider value={state}>
      <MessageMetaContext.Provider value={messageMeta}>
        <StructuredRenderersContext.Provider value={structuredRenderers ?? {}}>
          {children}
        </StructuredRenderersContext.Provider>
      </MessageMetaContext.Provider>
    </ActivityContext.Provider>
  );
}
