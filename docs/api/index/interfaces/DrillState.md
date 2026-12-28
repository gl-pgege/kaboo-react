[**@pgege/kaboo-react**](../../README.md)

***

# Interface: DrillState

Defined in: [src/types.ts:434](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L434)

Drill-down navigation state: the current path into the activity tree plus the
actions to move through it. Exposed by [useDrill](../functions/useDrill.md).

## Properties

### activeDrill

> **activeDrill**: `string` \| `null`

Defined in: [src/types.ts:438](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L438)

The deepest group id in the path, or `null` at the root.

***

### drillIn

> **drillIn**: (`groupId`) => `void`

Defined in: [src/types.ts:440](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L440)

Push a group id, descending one level.

#### Parameters

##### groupId

`string`

#### Returns

`void`

***

### drillPath

> **drillPath**: `string`[]

Defined in: [src/types.ts:436](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L436)

Group ids from root to the current level.

***

### drillToLevel

> **drillToLevel**: (`level`) => `void`

Defined in: [src/types.ts:446](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L446)

Trim the path to `level` (0-based), jumping to a breadcrumb.

#### Parameters

##### level

`number`

#### Returns

`void`

***

### drillToRoot

> **drillToRoot**: () => `void`

Defined in: [src/types.ts:444](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L444)

Clear the path, returning to the root.

#### Returns

`void`

***

### drillUp

> **drillUp**: () => `void`

Defined in: [src/types.ts:442](https://github.com/gl-pgege/kaboo-react/blob/main/src/types.ts#L442)

Pop the last group id, ascending one level.

#### Returns

`void`
