[**@pgege/kaboo-react**](../../README.md)

***

# Function: useKabooReattach()

> **useKabooReattach**(`agentId?`): () => `Promise`\<`void`\>

Defined in: [src/hooks/useKabooReattach.ts:17](https://github.com/gl-pgege/kaboo-react/blob/main/src/hooks/useKabooReattach.ts#L17)

Bring an open chat along to a run the server started (kaboo-runtime's runs started by events). A browser sitting
on an idle thread isn't streaming, so it doesn't see such a run until it connects again; `reattach()` connects the
chat's agent to its thread, which replays what it's missing (without repeating what it has) and streams the run
live. It does nothing while the agent is already running. Call it when the host's own live updates say a run began
on this thread (kaboo-runtime's `onRunStarted`).

## Parameters

### agentId?

`string`

## Returns

() => `Promise`\<`void`\>

## Example

```tsx
const reattach = useKabooReattach();
useEffect(() => onLiveEvent("assistant.turn", (turn) => turn.chat === threadId && reattach()), [threadId]);
```
