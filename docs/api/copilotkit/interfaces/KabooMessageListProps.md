[**@pgege/kaboo-react**](../../README.md)

***

# Interface: KabooMessageListProps

Defined in: src/integrations/KabooMessageList.tsx:24

Props for [KabooMessageList](../functions/KabooMessageList.md).

## Properties

### className?

> `optional` **className?**: `string`

Defined in: src/integrations/KabooMessageList.tsx:30

Extra class names for the list.

***

### elements

> **elements**: `ReactNode`[]

Defined in: src/integrations/KabooMessageList.tsx:26

The rendered rows, as CopilotKit hands them to its `children` render prop. Each carries a stable key.

***

### interrupt?

> `optional` **interrupt?**: `ReactNode`

Defined in: src/integrations/KabooMessageList.tsx:28

The open interrupt, drawn after the rows.

***

### virtualize?

> `optional` **virtualize?**: `number` \| `false`

Defined in: src/integrations/KabooMessageList.tsx:32

Virtualize after this many rows; `false` never virtualizes. Defaults to [VIRTUALIZE\_AFTER](../variables/VIRTUALIZE_AFTER.md).
