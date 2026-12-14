[**@pgege/kaboo-react**](../../README.md)

***

# Function: useSkipOpenRequests()

> **useSkipOpenRequests**(`agentId?`): () => `Promise`\<`void`\>

Defined in: [src/hooks/useKabooSend.ts:79](https://github.com/gl-pgege/kaboo-react/blob/main/src/hooks/useKabooSend.ts#L79)

Skip the requests waiting for the person, the way [useKabooSend](useKabooSend.md) does before it sends: each open
request gets the answer the person already gave it or a note that they moved on, and each open approval is
cancelled. Call it before handing a message to a composer that sends by itself, such as `<CopilotChat>`'s,
so its attachments and run handling stay its own.

## Parameters

### agentId?

`string`

The agent whose requests to skip; the provider's agent when omitted.

## Returns

`skip()`, resolving once the requests are answered (at once when nothing waits).

() => `Promise`\<`void`\>
