[**@pgege/kaboo-react**](../../README.md)

***

# Interface: SlotMessage

Defined in: [src/context/KabooSlots.tsx:9](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L9)

A chat message as the slot renderers receive it (CopilotKit's message shape,
loosely typed so hosts can read whatever fields their runtime provides).

## Indexable

> \[`key`: `string`\]: `unknown`

## Properties

### content?

> `optional` **content?**: `unknown`

Defined in: [src/context/KabooSlots.tsx:15](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L15)

The message content (string or content parts, per the runtime).

***

### id?

> `optional` **id?**: `string`

Defined in: [src/context/KabooSlots.tsx:11](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L11)

The message id.

***

### role?

> `optional` **role?**: `string`

Defined in: [src/context/KabooSlots.tsx:13](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L13)

The message role (`"user"`, `"assistant"`, ...).
