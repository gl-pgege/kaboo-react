[**@pgege/kaboo-react**](../../README.md)

***

# Function: KabooMessageList()

> **KabooMessageList**(`__namedParameters`): `Element`

Defined in: [src/integrations/KabooMessageList.tsx:63](https://github.com/gl-pgege/kaboo-react/blob/main/src/integrations/KabooMessageList.tsx#L63)

The message list [KabooMessageView](../variables/KabooMessageView.md) draws in place of CopilotKit's.

Long threads are virtualized, keyed by each row's own key rather than its
position. CopilotKit's list keyed row heights by position, so a row inserted
mid-list (a card added before a finished turn's answer, a run error, an
app's activity message) handed every later row its neighbour's height and
stopped resize tracking on the row after it: rows overlapped and gaps
opened. Keyed by row, a height and its resize tracking stay with their row
wherever it moves. It keeps CopilotKit's scroll container and its
pin-to-bottom behaviour, and the class names its styles target.

## Parameters

### \_\_namedParameters

[`KabooMessageListProps`](../interfaces/KabooMessageListProps.md)

## Returns

`Element`

## Example

```tsx
import { CopilotChatMessageView } from "@copilotkit/react-core/v2";
import { KabooMessageList } from "@pgege/kaboo-react/copilotkit";

function Messages(props: { messages: [] }) {
  return (
    <CopilotChatMessageView messages={props.messages}>
      {({ messageElements, interruptElement }) => (
        <KabooMessageList elements={messageElements} interrupt={interruptElement} />
      )}
    </CopilotChatMessageView>
  );
}
```
