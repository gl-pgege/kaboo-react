[**@pgege/kaboo-react**](../../README.md)

***

# Interface: DrillState

Defined in: [src/types.ts:467](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L467)

Drill-down navigation state: the current path into the activity tree plus the
actions to move through it. Exposed by [useDrill](../functions/useDrill.md).

## Properties

### activeDrill

> **activeDrill**: `string` \| `null`

Defined in: [src/types.ts:471](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L471)

The deepest group id in the path, or `null` at the root.

***

### drillIn

> **drillIn**: (`groupId`) => `void`

Defined in: [src/types.ts:473](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L473)

Push a group id, descending one level.

#### Parameters

##### groupId

`string`

#### Returns

`void`

***

### drillPath

> **drillPath**: `string`[]

Defined in: [src/types.ts:469](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L469)

Group ids from root to the current level.

***

### drillToLevel

> **drillToLevel**: (`level`) => `void`

Defined in: [src/types.ts:479](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L479)

Trim the path to `level` (0-based), jumping to a breadcrumb.

#### Parameters

##### level

`number`

#### Returns

`void`

***

### drillToRoot

> **drillToRoot**: () => `void`

Defined in: [src/types.ts:477](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L477)

Clear the path, returning to the root.

#### Returns

`void`

***

### drillUp

> **drillUp**: () => `void`

Defined in: [src/types.ts:475](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L475)

Pop the last group id, ascending one level.

#### Returns

`void`
