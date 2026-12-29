[**@pgege/kaboo-react**](../../README.md)

***

# Interface: DrillState

Defined in: [src/types.ts:439](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L439)

Drill-down navigation state: the current path into the activity tree plus the
actions to move through it. Exposed by [useDrill](../functions/useDrill.md).

## Properties

### activeDrill

> **activeDrill**: `string` \| `null`

Defined in: [src/types.ts:443](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L443)

The deepest group id in the path, or `null` at the root.

***

### drillIn

> **drillIn**: (`groupId`) => `void`

Defined in: [src/types.ts:445](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L445)

Push a group id, descending one level.

#### Parameters

##### groupId

`string`

#### Returns

`void`

***

### drillPath

> **drillPath**: `string`[]

Defined in: [src/types.ts:441](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L441)

Group ids from root to the current level.

***

### drillToLevel

> **drillToLevel**: (`level`) => `void`

Defined in: [src/types.ts:451](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L451)

Trim the path to `level` (0-based), jumping to a breadcrumb.

#### Parameters

##### level

`number`

#### Returns

`void`

***

### drillToRoot

> **drillToRoot**: () => `void`

Defined in: [src/types.ts:449](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L449)

Clear the path, returning to the root.

#### Returns

`void`

***

### drillUp

> **drillUp**: () => `void`

Defined in: [src/types.ts:447](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L447)

Pop the last group id, ascending one level.

#### Returns

`void`
