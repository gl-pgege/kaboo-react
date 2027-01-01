[**@pgege/kaboo-react**](../../README.md)

***

# Interface: KabooSlots

Defined in: [src/context/KabooSlots.tsx:50](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L50)

App-supplied render slots for the chat surfaces. kaboo-react renders nothing
in these positions by default — each slot is pure mechanism, letting hosts
attach their own policy (end-of-turn artifact cards, timestamps, run-start
indicators) without the library forcing an opinion.

Provide them once on [KabooProvider](../functions/KabooProvider.md) (or per-view on
`KabooMessageView`, which takes precedence).

## Properties

### assistantMessageFooter?

> `optional` **assistantMessageFooter?**: (`message`) => `ReactNode`

Defined in: [src/context/KabooSlots.tsx:61](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L61)

Rendered under each assistant message (e.g. a timestamp row).

#### Parameters

##### message

[`SlotMessage`](SlotMessage.md)

#### Returns

`ReactNode`

***

### composerTop?

> `optional` **composerTop?**: () => `ReactNode`

Defined in: [src/context/KabooSlots.tsx:82](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L82)

Rendered above the message input, inside the composer area (e.g. a line saying what's running in the
background). Nothing by default.

#### Returns

`ReactNode`

***

### eventRow?

> `optional` **eventRow?**: (`ctx`) => `ReactNode`

Defined in: [src/context/KabooSlots.tsx:77](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L77)

Rendered in place of a message that opened a run events started (`withMessage: false`: the result row, not a
bubble), and under a person's message that took waiting events with it (`withMessage: true`). Defaults to
[KabooEventRow](../functions/KabooEventRow.md) and [KabooEventNote](../functions/KabooEventNote.md); hosts add their own actions, such as a Details link.

#### Parameters

##### ctx

[`EventRowContext`](EventRowContext.md)

#### Returns

`ReactNode`

***

### runStartIndicator?

> `optional` **runStartIndicator?**: `ComponentType`

Defined in: [src/context/KabooSlots.tsx:71](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L71)

Rendered while a run is in flight until the current turn's first activity
group appears (a swarm/graph member or a delegated agent, active or
finished), covering the gap right after send where the UI otherwise looks
idle. Groups from earlier turns don't count. The current turn is the one
the latest user message started, read from its `kaboo.message_meta`
event; without that event the indicator hides while any group is active.
Defaults to CopilotKit's streaming cursor.

***

### turnFooter?

> `optional` **turnFooter?**: (`ctx`) => `ReactNode`

Defined in: [src/context/KabooSlots.tsx:57](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L57)

Rendered once per completed turn, after the turn's final assistant
message, with every activity group that turn produced. The natural home
for end-of-turn artifact cards (e.g. "here's the dashboard this turn
built"), derived from `structuredOutput` on the turn's groups.

#### Parameters

##### ctx

[`TurnFooterContext`](TurnFooterContext.md)

#### Returns

`ReactNode`

***

### userMessageFooter?

> `optional` **userMessageFooter?**: (`message`) => `ReactNode`

Defined in: [src/context/KabooSlots.tsx:59](https://github.com/gl-pgege/kaboo-react/blob/main/src/context/KabooSlots.tsx#L59)

Rendered under each user message bubble (e.g. a timestamp row).

#### Parameters

##### message

[`SlotMessage`](SlotMessage.md)

#### Returns

`ReactNode`
