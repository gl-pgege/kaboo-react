[**@pgege/kaboo-react**](../../README.md)

***

# Interface: TurnFooterContext

Defined in: [src/context/KabooSlots.tsx:20](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L20)

Context handed to a [KabooSlots.turnFooter](KabooSlots.md#turnfooter) renderer.

## Properties

### groups

> **groups**: [`GroupEntry`](../type-aliases/GroupEntry.md)[]

Defined in: [src/context/KabooSlots.tsx:26](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L26)

Every activity group the turn produced (roots and nested), in stream order.

***

### message

> **message**: [`SlotMessage`](SlotMessage.md)

Defined in: [src/context/KabooSlots.tsx:24](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L24)

The anchor message itself.

***

### messageId

> **messageId**: `string`

Defined in: [src/context/KabooSlots.tsx:22](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L22)

Id of the turn's final assistant message (the footer's anchor).

***

### runIds

> **runIds**: `string`[]

Defined in: [src/context/KabooSlots.tsx:32](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L32)

Every AG-UI run the turn spanned, in order. A turn paused for an approval
or a question resumes in a new run, so anything a host keys by run (files
or versions the turn made) is found under one of these.

***

### traceId?

> `optional` **traceId?**: `string`

Defined in: [src/context/KabooSlots.tsx:38](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L38)

OpenTelemetry trace id of the turn's root run, when the workflow service
ran with telemetry enabled. Hosts use this to attach feedback scores to
the exact trace. Absent when telemetry is off.
