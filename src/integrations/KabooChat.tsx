import type { ComponentProps } from "react";
import {
  CopilotChat,
  CopilotChatInput,
  useCopilotChatConfiguration,
  type CopilotChatInputProps,
} from "@copilotkit/react-core/v2";
import { useSkipOpenRequests } from "../hooks/useKabooSend";
import { useKabooSlots } from "../context/KabooSlots";
import { DrillDetailView } from "../components/DrillDetailView";
import { GlassTabs } from "../components/GlassTabs";
import { KabooMessageView } from "./KabooMessageView";

/** Props for {@link KabooChat}: anything `<CopilotChat>` takes. */
export type KabooChatProps = Partial<ComponentProps<typeof CopilotChat>>;

/**
 * `<CopilotChat>`'s composer, sending so that a new message skips any open request: the requests are answered
 * first, then CopilotChat's own submit runs, so attachments, the queue and the run stay CopilotChat's. Pass it
 * as `input` with your own slots, such as `addMenuButton`. The `composerTop` slot renders above it.
 */
export function KabooChatInput(props: CopilotChatInputProps) {
  const config = useCopilotChatConfiguration();
  const skip = useSkipOpenRequests(config?.agentId);
  const { composerTop } = useKabooSlots();
  const submit = props.onSubmitMessage;
  const top = composerTop?.();
  return (
    <>
      {top ? <div className="kaboo-composer-top">{top}</div> : null}
      <CopilotChatInput
        {...props}
        onSubmitMessage={async (value) => {
          await skip();
          await submit?.(value);
        }}
      />
    </>
  );
}

/**
 * The chat panel: `<CopilotChat>` with kaboo's transcript, plus the drill-down
 * tabs and detail view for sub-agents. Its composer skips any open request
 * before it sends, as `useKabooSend` does. Place it anywhere under
 * `KabooProvider`, which can sit at the route so canvases beside the chat
 * share the agent.
 *
 * @example
 * ```tsx
 * import { KabooProvider } from "@pgege/kaboo-react";
 * import { KabooChat } from "@pgege/kaboo-react/copilotkit";
 *
 * export function Page({ threadId }: { threadId: string }) {
 *   return (
 *     <KabooProvider runtimeUrl="/api/copilotkit" agent="kaboo" threadId={threadId}>
 *       <KabooChat />
 *     </KabooProvider>
 *   );
 * }
 * ```
 */
export function KabooChat(props: KabooChatProps) {
  return (
    <>
      <GlassTabs />
      <CopilotChat
        messageView={KabooMessageView}
        input={KabooChatInput as unknown as KabooChatProps["input"]}
        {...props}
      />
      <DrillDetailView />
    </>
  );
}
