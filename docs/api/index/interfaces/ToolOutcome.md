[**@pgege/kaboo-react**](../../README.md)

***

# Interface: ToolOutcome

Defined in: [src/types.ts:388](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L388)

How a tool call ended, as the workflow service reported it.

## Properties

### error?

> `optional` **error?**: `string`

Defined in: [src/types.ts:392](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L392)

What went wrong, when it failed.

***

### fix?

> `optional` **fix?**: `string`

Defined in: [src/types.ts:394](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L394)

What to do about it, when the tool said.

***

### label?

> `optional` **label?**: `string`

Defined in: [src/types.ts:399](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L399)

What the call did, in the person's words, when the tool's result said
(kaboo-workflows' `label`, from an MCP result's `kaboo_step.label`).

***

### status

> **status**: `"success"` \| `"error"`

Defined in: [src/types.ts:390](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L390)

`"error"` when the call failed.
