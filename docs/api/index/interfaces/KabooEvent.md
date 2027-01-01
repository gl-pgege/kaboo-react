[**@pgege/kaboo-react**](../../README.md)

***

# Interface: KabooEvent

Defined in: [src/types.ts:448](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L448)

Something that happened while no one was talking to the agent (a background task finishing), as kaboo-runtime
delivers it.

## Properties

### body?

> `optional` **body?**: `string`

Defined in: [src/types.ts:456](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L456)

What the agent was told to act on (a failing check's message).

***

### data?

> `optional` **data?**: `Record`\<`string`, `unknown`\>

Defined in: [src/types.ts:460](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L460)

Anything else the host sent with it (a task number, a link).

***

### id

> **id**: `string`

Defined in: [src/types.ts:450](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L450)

Unique per event.

***

### kind

> **kind**: `string`

Defined in: [src/types.ts:452](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L452)

What kind of thing happened, in the host's terms (`task.finished`).

***

### status?

> `optional` **status?**: `"stopped"` \| `"passed"` \| `"failed"` \| `"couldnt"`

Defined in: [src/types.ts:458](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L458)

How it went, for the row's icon.

***

### title

> **title**: `string`

Defined in: [src/types.ts:454](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L454)

One line for the person ("Checks passed for draft 3").
