/**
 * A single tool invocation captured within an agent's activity group. One
 * `ToolCall` maps to one AG-UI tool-call and carries enough state to render the
 * live tool row, its input summary, and its result (or cancellation).
 */
export interface ToolCall {
  /** AG-UI tool-call id. Stable key used to correlate rows, cards, and gates. */
  toolUseId: string;
  /** The tool's machine name (e.g. `run_sql`, `ask_user`). */
  toolName: string;
  /** Optional human-friendly label shown instead of `toolName`. */
  toolLabel?: string;
  /** The raw tool input (arbitrary JSON), summarized by the formatters. */
  toolInput?: unknown;
  /** The raw tool result, if the call has completed. */
  toolResult?: string;
  /** Lifecycle state of the call, driving the row's icon and status text. */
  status: "running" | "done" | "success" | "error" | "cancelled";
  error?: string;
  fix?: string;
  startedAt?: number;
  endedAt?: number;
}

/**
 * One chronological entry in an agent's timeline: either a streamed text segment
 * or a tool call, interleaved in the order they occurred.
 */
export type TimelineEntry =
  | {
      /** Discriminator: a streamed text segment. */
      type: "text";
      /** The streamed text for this segment. */
      text: string;
    }
  | {
      /** Discriminator: a tool call. */
      type: "tool";
      /**
       * Reference to the call in the owning group's `tools`, which holds the
       * only copy. Resolve it with `resolveTimelineTool`.
       */
      toolUseId: string;
    };

/**
 * A single multiple-choice question in a human-in-the-loop form interrupt. The
 * person picks one option (or several when `multiple`), and can always choose
 * Other to answer in their own words — the card adds that choice.
 */
export interface FormQuestion {
  /** The prompt text shown to the user. */
  question: string;
  /** The choices, two or more. */
  options: string[];
  /** Whether the person may choose several options. */
  multiple?: boolean;
}

/**
 * How far an approval reaches: this call (`once`), this conversation
 * (`thread`, "Allow for this chat"), or from now on (`always`).
 */
export type ApprovalScope = "once" | "thread" | "always";

/** What a remembered decision covers, as the agent described it. */
export interface ApprovalSubject {
  /** Stable key the agent matches calls against (by default the tool name). */
  key: string;
  /** Human label for the subject. */
  label: string;
}

/**
 * An approval interrupt: the agent is asking the user to approve or reject a
 * gated tool call before it runs.
 */
export interface ApprovalReason {
  /** Discriminator marking this as an approval gate. */
  type: "approval";
  /** Human-readable description of what is being approved. */
  message: string;
  /** Name of the gated tool awaiting approval. */
  tool_name: string;
  /** The proposed tool input, shown for review. */
  tool_input?: unknown;
  /** What "Allow for this chat" or "Always allow" would cover. */
  subject?: ApprovalSubject;
  /** The scopes the person may choose; absent means `once` only. */
  scopes?: ApprovalScope[];
  /** ISO-8601 deadline; after it the request can only be dismissed. */
  expiresAt?: string;
  /**
   * The tool's own request id, when the tool asked for this approval itself.
   * The host forwards the decision to that tool's service; a card needn't use it.
   */
  request?: string;
  /**
   * What kind of request the tool's service sent: for example `tool-call`, or
   * `script-run` for a whole command in a sandbox (see {@link ScriptRunCard}).
   */
  kind?: string;
  /** What the tool's service built for the person to see; its shape depends on `kind`. */
  card?: Record<string, unknown>;
}

/**
 * The card a sandbox's service sends with a `script-run` approval
 * (kaboo-workspace): what one command will change, what it reads, the data it
 * applies, and the command and scripts themselves.
 */
export interface ScriptRunCard {
  /** The card's heading. */
  title: string;
  /** Each call in the command that changes data. */
  changes: Array<{
    /** The tool's command words, e.g. `products update-many`. */
    command: string;
    /** The operation it calls. */
    operation: string;
    /** What the operation does, in plain words. */
    description?: string;
    /** Flags written literally in the command, by name. */
    flags: Record<string, string>;
    /** Inside a loop, so it may run many times. */
    repeated: boolean;
    /** Where it was found: `command`, or a script's path. */
    source: string;
    /** A data file it applies, with its row count and first rows. */
    input?: {
      /** The file, relative to the agent's home folder. */
      path: string;
      /** How many rows it holds. */
      rows: number;
      /** Its first rows, as written. */
      preview: string[];
    };
  }>;
  /** The calls that only read, by command words. */
  reads: string[];
  /** The command as the agent wrote it. */
  command: string;
  /** Scripts the command runs, path → text. */
  scripts: Record<string, string>;
}

/**
 * The answer an approval card sends back. An approval runs the call (with an
 * optional edit and how far it reaches); a denial is sent as `cancelled`, so an
 * agent that predates denial reasons can never mistake it for approval.
 */
export type ApprovalDecision =
  | {
      /** Run the call. */
      status: "approved";
      /** How far the approval reaches; `once` when absent. */
      scope?: ApprovalScope;
      /** The person's edit of the call's input. */
      tool_input?: unknown;
    }
  | {
      /** Do not run the call. */
      status: "cancelled";
      /** The person's reason, handed to the agent. */
      reason?: string;
    };

/**
 * An app's own request kind (`files`, `datasources`, …), raised by the app's
 * tool and rendered by the renderer the app registers for its `type` in
 * `interruptRenderers`. Kinds without a renderer get a minimal card with the
 * message and Skip.
 */
export interface CustomRequestReason {
  /** The kind, matched against `interruptRenderers`. */
  type: string;
  /** What the request is for, shown by the fallback card. */
  message?: string;
  /** The app's own fields. */
  [field: string]: unknown;
}

/**
 * A form interrupt: the agent is asking the user one or more questions and
 * waiting for the answers before it continues.
 */
export interface FormReason {
  /** Discriminator marking this as a form prompt. */
  type: "form";
  /** The questions to present, rendered in order. */
  questions: FormQuestion[];
}

/**
 * The reason a run paused for human input — either an {@link ApprovalReason}
 * (approve/reject a gated tool) or a {@link FormReason} (answer questions).
 */
export type InterruptReason = ApprovalReason | FormReason;

/**
 * A single open interrupt from the AG-UI run, as delivered by CopilotKit.
 * Multiple can be open at once (e.g. parallel gates); each is resolved by `id`.
 */
export interface InterruptData {
  /** Unique interrupt id, used to resolve this gate independently. */
  id: string;
  /** The interrupt's name (typically the originating tool name). */
  name: string;
  /** Why the run paused, and what input it needs. */
  reason: InterruptReason | CustomRequestReason;
}

/**
 * Props for a custom interrupt renderer supplied via `interruptRenderers`.
 * Receives the reason plus resolve/cancel callbacks so a bespoke UI can drive
 * the gate. A renderer for an app's own request kind types its reason with the
 * parameter, e.g. `InterruptRendererProps<FilesRequest>`.
 */
export interface InterruptRendererProps<
  R extends {
    /** The request kind. */
    type: string;
  } = InterruptReason,
> {
  /** Why the run paused, and what input it needs. */
  reason: R;
  /** Resume the run with the user's answer/approval payload. */
  onResolve: (payload: unknown) => void;
  /** Skip the request: the run resumes without an answer or an approval. */
  onCancel: () => void;
  /**
   * The interrupt's originating tool-call id, when available. Used to correlate
   * the answered form with the durable tool-call card that renders the Q&A
   * inline in the transcript.
   */
  toolCallId?: string;
}

/**
 * LLM token usage totals, as accumulated by kaboo-workflows from each agent
 * completion. Appears on a {@link StreamGroup} (per-agent totals) and in
 * {@link ActivityState.usageByRun} (per-run rollup). Counts accumulate across
 * repeat completions (interrupt resumes, delegate re-entry).
 */
export interface TokenUsage {
  /** Prompt/input tokens consumed, not counting cache reads or writes. */
  inputTokens: number;
  /** Completion/output tokens produced. */
  outputTokens: number;
  /** Total tokens (as reported by the model provider). */
  totalTokens: number;
  /**
   * Input tokens served from the provider's prompt cache (billed at a steep
   * discount), counted apart from {@link TokenUsage.inputTokens}. Absent on
   * streams from services that predate cache accounting.
   */
  cacheReadInputTokens?: number;
  /** Input tokens written to the provider's prompt cache. Absent on older streams. */
  cacheWriteInputTokens?: number;
  /**
   * Accumulated dollar cost of the LLM calls, as reported by the provider's
   * usage accounting. Absent on older streams or providers without per-call
   * cost reporting.
   */
  cost?: number;
}

/**
 * One node of kaboo's hierarchical activity tree: a single agent run and its
 * streamed text, tool calls, timeline, structured output, and (optional)
 * open interrupt. Groups nest via {@link StreamGroup.parentGroup} to form the
 * drill-down hierarchy.
 */
export interface StreamGroup {
  /** Display title for the group's card. */
  title: string;
  /** The agent's machine name (used to correlate inline cards). */
  agentName: string;
  /** Parent group id, or `null` for a top-level group. */
  parentGroup: string | null;
  /**
   * The delegating tool-call id (AG-UI `toolCallId`) that spawned this group.
   * Stable key for correlating an inline chat card with its activity group.
   * `null`/absent for the entry agent and non-delegated groups.
   */
  toolCallId?: string | null;
  /**
   * The AG-UI `runId` of the turn that produced this group. `null`/absent for
   * older streams. Note: an interrupt/resume changes the `runId` mid-turn, so
   * prefer {@link StreamGroup.turnId} for turn scoping.
   */
  runId?: string | null;
  /**
   * Every AG-UI run that streamed into this group, in order: the run that
   * opened it, then each run that resumed the turn after an approval or a
   * question (kaboo-workflows 0.28.2 and later; absent for older streams).
   */
  runIds?: string[] | null;
  /**
   * The logical turn that produced this group — stable across an
   * interrupt/resume (server-stamped). All groups of one user turn share it, so
   * the UI can bind them to that turn's single chat reply without fragmenting
   * on `runId`. `null`/absent for older streams.
   */
  turnId?: string | null;
  /**
   * The task this agent was handed (its latest human/handoff message), shown at
   * the top of the card so you can see what each agent was asked to do.
   */
  task?: string | null;
  /**
   * True when this agent's streamed text IS the chat reply (the swarm/graph
   * `chat_output`, or a delegate manager). Inline cards suppress only this
   * group's text so the answer isn't duplicated between the card and the bubble.
   */
  isChatReply?: boolean;
  /**
   * True for a plain-agent entry group: its text and tool calls are already
   * rendered inline in the chat by the host (CopilotKit), so this group exists
   * only to enrich those tool rows (labels, formatted results, error status)
   * and must never be drawn as its own card.
   */
  inlineChatOwner?: boolean;
  /**
   * Lifecycle state of the group's run. `"stopped"` is client-derived: when a
   * run ends (`RUN_FINISHED`/`RUN_ERROR`) with the group still `"active"`, the
   * activity provider settles it to `"stopped"` so no card spins forever after
   * an abort — workflows themselves never emit it.
   */
  status: "active" | "completed" | "error" | "interrupted" | "stopped";
  error?: string;
  /** Every tool call made in this group, in call order. */
  tools: ToolCall[];
  /** Interleaved text/tool entries in chronological order. */
  timeline: TimelineEntry[];
  /** The open interrupt for this group, when it is paused for input. */
  interrupt?: InterruptData;
  /** Structured (schema-shaped) output emitted by the agent, if any. */
  structuredOutput?: Record<string, unknown>;
  /** Name of the schema for {@link StreamGroup.structuredOutput}, selecting a renderer. */
  outputSchemaName?: string;
  /** Accumulated LLM token usage for this agent, once it has completed at least once. */
  usage?: TokenUsage;
  /**
   * OpenTelemetry trace id (32-char hex) of the agent invocation that produced
   * this group, when the workflow service runs with telemetry enabled. The
   * correlation key for attaching feedback scores to the exact trace in an
   * observability backend (e.g. Langfuse). Absent when telemetry is off or the
   * stream predates it.
   */
  traceId?: string | null;
}

/**
 * The full activity snapshot for a conversation: every {@link StreamGroup}
 * keyed by group id. This is what {@link useActivity} exposes.
 */
export interface ActivityState {
  /** All activity groups for the current thread, keyed by group id. */
  groups: Record<string, StreamGroup>;
  /**
   * Per-run token usage rollup, keyed by AG-UI `runId`. Accumulated
   * independently of groups so run totals include every agent completion —
   * even groupless ones. Absent on streams from older services.
   */
  usageByRun?: Record<string, TokenUsage>;
  /**
   * Per-run OpenTelemetry trace id (the run's root trace), keyed by AG-UI
   * `runId`. Present only when the workflow service runs with telemetry
   * enabled. Use it to attach run-level feedback scores to the exact trace.
   */
  traceByRun?: Record<string, string>;
  /**
   * How each top-level tool call ended, keyed by tool-call id: the `status`,
   * `error` and `fix` the workflow service puts in the metadata of its
   * `TOOL_CALL_RESULT`. Sub-agent calls carry the same on their {@link ToolCall}.
   */
  toolOutcomes?: Record<string, ToolOutcome>;
  /**
   * Why each failed run failed, keyed by AG-UI `runId`: the run's `RUN_ERROR`
   * live, or the `kaboo.run_error` event kaboo-runtime puts in its place on
   * replay.
   */
  errorByRun?: Record<string, RunError>;
}

/** How a tool call ended, as the workflow service reported it. */
export interface ToolOutcome {
  /** `"error"` when the call failed. */
  status: "success" | "error";
  /** What went wrong, when it failed. */
  error?: string;
  /** What to do about it, when the tool said. */
  fix?: string;
  /**
   * What the call did, in the person's words, when the tool's result said
   * (kaboo-workflows' `label`, from an MCP result's `kaboo_step.label`).
   */
  label?: string;
}

/** Why a run failed. */
export interface RunError {
  /** The run's error message. */
  message: string;
  /** The error code, when the run gave one. */
  code?: string;
}

/**
 * Durable per-message metadata, recovered from the run's event stream (the
 * `kaboo.message_meta` CUSTOM event emitted by kaboo-runtime and event
 * timestamps). Because it rides events — which persist verbatim and replay on
 * reconnect — it survives reloads, unlike session-only registries.
 */
export interface MessageMeta {
  /** Wall-clock time the message was accepted/streamed, epoch milliseconds. */
  createdAt?: number;
  /**
   * References the message was sent with (`state.kaboo_references` at run
   * start), for rendering reference chips on replayed transcripts.
   */
  references?: unknown[];
  /**
   * The AG-UI run that produced this message, or for a user message the run
   * that accepted it, derived from the event stream itself (the enclosing
   * `RUN_STARTED` at the message's start event or its `kaboo.message_meta`
   * event). Unlike CopilotKit's session-only message-to-run registry, this
   * survives thread replay, where replayed messages would otherwise all be
   * attributed to the synthetic connect run.
   */
  runId?: string;
  /**
   * `"event"` when the message opened a run that events started (kaboo-runtime's `deliver`): a user-role message to
   * the agent that isn't from the person, shown as a result row instead of a bubble.
   */
  role?: string;
  /** The events an `"event"` message delivers. */
  events?: KabooEvent[];
  /** Events that waited for the person and went with this message of theirs (`kaboo.events_delivered`). */
  deliveredEvents?: KabooEvent[];
}

/**
 * Something that happened while no one was talking to the agent (a background task finishing), as kaboo-runtime
 * delivers it.
 */
export interface KabooEvent {
  /** Unique per event. */
  id: string;
  /** What kind of thing happened, in the host's terms (`task.finished`). */
  kind: string;
  /** One line for the person ("Checks passed for draft 3"). */
  title: string;
  /** What the agent was told to act on (a failing check's message). */
  body?: string;
  /** How it went, for the row's icon. */
  status?: "passed" | "failed" | "couldnt" | "stopped";
  /** Anything else the host sent with it (a task number, a link). */
  data?: Record<string, unknown>;
}

/**
 * Drill-down navigation state: the current path into the activity tree plus the
 * actions to move through it. Exposed by {@link useDrill}.
 */
export interface DrillState {
  /** Group ids from root to the current level. */
  drillPath: string[];
  /** The deepest group id in the path, or `null` at the root. */
  activeDrill: string | null;
  /** Push a group id, descending one level. */
  drillIn: (groupId: string) => void;
  /** Pop the last group id, ascending one level. */
  drillUp: () => void;
  /** Clear the path, returning to the root. */
  drillToRoot: () => void;
  /** Trim the path to `level` (0-based), jumping to a breadcrumb. */
  drillToLevel: (level: number) => void;
}
