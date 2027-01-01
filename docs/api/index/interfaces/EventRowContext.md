[**@pgege/kaboo-react**](../../README.md)

***

# Interface: EventRowContext

Defined in: [src/context/KabooSlots.tsx:86](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L86)

Context handed to a [KabooSlots.eventRow](KabooSlots.md#eventrow) renderer.

## Properties

### events

> **events**: [`KabooEvent`](KabooEvent.md)[]

Defined in: [src/context/KabooSlots.tsx:88](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L88)

The events (kaboo-runtime's `KabooEvent`s).

***

### messageId

> **messageId**: `string`

Defined in: [src/context/KabooSlots.tsx:90](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L90)

The message they belong to.

***

### withMessage

> **withMessage**: `boolean`

Defined in: [src/context/KabooSlots.tsx:92](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L92)

`true` under a person's message that took them along; `false` as the row a run started by events opens with.
