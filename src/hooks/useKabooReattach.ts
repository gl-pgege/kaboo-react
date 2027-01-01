import { useCallback } from "react";
import { useAgent, useCopilotKit } from "@copilotkit/react-core/v2";

/**
 * Bring an open chat along to a run the server started (kaboo-runtime's runs started by events). A browser sitting
 * on an idle thread isn't streaming, so it doesn't see such a run until it connects again; `reattach()` connects the
 * chat's agent to its thread, which replays what it's missing (without repeating what it has) and streams the run
 * live. It does nothing while the agent is already running. Call it when the host's own live updates say a run began
 * on this thread (kaboo-runtime's `onRunStarted`).
 *
 * @example
 * ```tsx
 * const reattach = useKabooReattach();
 * useEffect(() => onLiveEvent("assistant.turn", (turn) => turn.chat === threadId && reattach()), [threadId]);
 * ```
 */
export function useKabooReattach(agentId?: string): () => Promise<void> {
  const { copilotkit } = useCopilotKit();
  const { agent } = useAgent({ ...(agentId ? { agentId } : {}), updates: [] });
  return useCallback(async () => {
    if (!agent || agent.isRunning) return;
    await copilotkit.connectAgent({ agent });
  }, [copilotkit, agent]);
}
