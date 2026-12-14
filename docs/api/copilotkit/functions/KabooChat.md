[**@pgege/kaboo-react**](../../README.md)

***

# Function: KabooChat()

> **KabooChat**(`props`): `Element`

Defined in: [src/integrations/KabooChat.tsx:57](https://github.com/gl-pgege/kaboo-react/blob/main/src/integrations/KabooChat.tsx#L57)

The chat panel: `<CopilotChat>` with kaboo's transcript, plus the drill-down
tabs and detail view for sub-agents. Its composer skips any open request
before it sends, as `useKabooSend` does. Place it anywhere under
`KabooProvider`, which can sit at the route so canvases beside the chat
share the agent.

## Parameters

### props

[`KabooChatProps`](../type-aliases/KabooChatProps.md)

## Returns

`Element`

## Example

```tsx
import { KabooProvider } from "@pgege/kaboo-react";
import { KabooChat } from "@pgege/kaboo-react/copilotkit";

export function Page({ threadId }: { threadId: string }) {
  return (
    <KabooProvider runtimeUrl="/api/copilotkit" agent="kaboo" threadId={threadId}>
      <KabooChat />
    </KabooProvider>
  );
}
```
