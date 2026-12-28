[**@pgege/kaboo-react**](../../README.md)

***

# Interface: ScriptRunCard

Defined in: [src/types.ts:112](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L112)

The card a sandbox's service sends with a `script-run` approval
(kaboo-workspace): what one command will change, what it reads, the data it
applies, and the command and scripts themselves.

## Properties

### changes

> **changes**: `object`[]

Defined in: [src/types.ts:116](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L116)

Each call in the command that changes data.

#### command

> **command**: `string`

The tool's command words, e.g. `products update-many`.

#### description?

> `optional` **description?**: `string`

What the operation does, in plain words.

#### flags

> **flags**: `Record`\<`string`, `string`\>

Flags written literally in the command, by name.

#### input?

> `optional` **input?**: `object`

A data file it applies, with its row count and first rows.

##### input.path

> **path**: `string`

The file, relative to the agent's home folder.

##### input.preview

> **preview**: `string`[]

Its first rows, as written.

##### input.rows

> **rows**: `number`

How many rows it holds.

#### operation

> **operation**: `string`

The operation it calls.

#### repeated

> **repeated**: `boolean`

Inside a loop, so it may run many times.

#### source

> **source**: `string`

Where it was found: `command`, or a script's path.

***

### command

> **command**: `string`

Defined in: [src/types.ts:142](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L142)

The command as the agent wrote it.

***

### reads

> **reads**: `string`[]

Defined in: [src/types.ts:140](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L140)

The calls that only read, by command words.

***

### scripts

> **scripts**: `Record`\<`string`, `string`\>

Defined in: [src/types.ts:144](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L144)

Scripts the command runs, path → text.

***

### title

> **title**: `string`

Defined in: [src/types.ts:114](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L114)

The card's heading.
