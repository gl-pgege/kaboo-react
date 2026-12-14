[**@pgege/kaboo-react**](../../README.md)

***

# Function: KabooChatInput()

> **KabooChatInput**(`props`): `Element`

Defined in: [src/integrations/KabooChat.tsx:21](https://github.com/gl-pgege/kaboo-react/blob/main/src/integrations/KabooChat.tsx#L21)

`<CopilotChat>`'s composer, sending so that a new message skips any open request: the requests are answered
first, then CopilotChat's own submit runs, so attachments, the queue and the run stay CopilotChat's. Pass it
as `input` with your own slots, such as `addMenuButton`.

## Parameters

### props

`CopilotChatInputProps`

## Returns

`Element`
