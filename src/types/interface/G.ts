import { GraphPinsSpec, GraphSubPinSpec } from '..'
import { MoveMapping } from '../../Class/Graph/buildMoveMap'
import { Moves } from '../../Class/Graph/buildMoves'
import Merge from '../../Class/Merge'
import { SnapshotOpt, Unit } from '../../Class/Unit'
import { Pin } from '../../Pin'
import { PinOpt } from '../../PinOpt'
import { Action } from '../Action'
import { BundleSpec } from '../BundleSpec'
import { Dict } from '../Dict'
import { GraphMergeSpec } from '../GraphMergeSpec'
import { GraphMergesSpec } from '../GraphMergesSpec'
import { GraphPinSpec } from '../GraphPinSpec'
import { GraphSpec } from '../GraphSpec'
import { GraphUnitSpec } from '../GraphUnitSpec'
import { GraphUnitsSpec } from '../GraphUnitsSpec'
import { IO } from '../IO'
import { IOOf } from '../IOOf'
import { UnitBundleSpec } from '../UnitBundleSpec'

export type GraphSelection = {
  merge?: string[]
  link?: {
    unitId: string
    type: IO
    pinId: string
  }[]
  unit?: string[]
  plug?: {
    type: IO
    pinId: string
    subPinId: string
    template?: boolean
  }[]
  data?: string[]
}

export type GraphSelectionData = {
  pin?: Dict<IOOf<Dict<string>>>
  plug?: Dict<IOOf<Dict<string>>>
}

export type GraphSelectionSpec = {
  units: GraphUnitsSpec
  merges: GraphMergesSpec
  inputs: GraphPinsSpec
  outputs: GraphPinsSpec
}

export type G_MoveSubgraphIntoArgs = [
  string,
  GraphSpec,
  GraphSelection,
  MoveMapping,
  Moves,
  ...any[],
]

export interface G<
  I extends Dict<any> = Dict<any>,
  O extends Dict<any> = Dict<any>,
  U_ = any,
> {
  getSpec(): GraphSpec
  getBundleSpec(opt: SnapshotOpt): BundleSpec
  getSubPinSpec(type: IO, pinId: string, subPinId: string): GraphSubPinSpec
  getExposedInputPin<K extends keyof I>(pinId: K): Pin<I[K]>
  getExposedOutputPin<K extends keyof O>(pinId: K): Pin<O[K]>
  getExposedPinSpec(type: IO, pinId: string): GraphPinSpec
  getExposedInputSpec(pinId: string): GraphPinSpec
  getExposedOutputSpec(pinId: string): GraphPinSpec
  getGraphUnitSpec(unitId: string): GraphUnitSpec
  getUnitByPath(path: string[]): U_
  getUnitPin(unitId: string, type: IO, pinId: string): Pin<any>
  getUnitData(
    unitId: string,
    type: IO,
    pinId: string
  ): { input: Dict<any>; output: Dict<any> }
  getUnitInput(unitId: string, pinId: string): Pin<any>
  getUnitOutput(unitId: string, pinId: string): Pin<any>
  getGraphChildren(): Dict<any>
  getGraphPinData(): object
  getUnitInputData(unitId: string): Dict<any>
  getGraphMergeInputData(): Dict<any>
  getGraphErr(): Dict<string | null>
  getMergeData(mergeId: string): any
  getMergeCount(): number
  getMergeUnitCount(mergeId: string): number
  getMergePinCount(mergeId: string): number
  getMergesSpec(): GraphMergesSpec
  getMergeSpec(mergeId: string): GraphMergeSpec
  getUnits(): Dict<U_>
  getUnit(unitId: string): U_
  getMerges(): { [unitId: string]: U_ }
  getPinPlugCount(type: IO, pinId: string): number
  getPlugSpecs(): IOOf<Dict<Dict<GraphSubPinSpec>>>
  getMerge(mergeId: string): U_
  getUnitPinData(unitId: string, type: IO, pinId: string): any
  getExposedPinSpecs(): IOOf<GraphPinsSpec>
  isElement(): boolean
  isUnitPinRef(unitId: string, type: IO, pinId: string): boolean
  isUnitPinConstant(unitId: string, type: IO, pinId: string): boolean
  hasUnit(unitId: string): boolean
  hasMerge(mergeId: string): boolean
  hasMergePin(mergeId: string, unitId: string, type: IO, pinId: string): boolean
  hasPlug(type: IO, pinId: string, subPinId: string): boolean
  addUnitSpec(unitId: string, unit: UnitBundleSpec, ...extra: any[]): void
  addUnit(
    unitId: string,
    unit: U_,
    bundle?: UnitBundleSpec,
    ...extra: any[]
  ): void
  addMerge(mergeSpec: GraphMergeSpec, mergeId: string, ...extra: any[]): void
  addPinToMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string,
    ...extra: any[]
  ): void
  removeUnit(unitId: string, destroy: boolean, ...extra: any[]): void
  removeRoot(subComponentId: string): void
  removeMerge(mergeId: string, ...extra: any[]): void
  removePinFromMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string,
    ...extra: any[]
  ): void
  removeUnitPinData(
    unitId: string,
    type: IO,
    pinId: string,
    ...extra: any[]
  ): any
  removeMergeData(mergeId: string): any
  removePinOrMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string,
    ...extra: any[]
  ): void
  takeUnitErr(unitId: string): string | null
  exposePinSet(
    type: IO,
    pinId: string,
    pinSpec: GraphPinSpec,
    ...flags: any[]
  ): void
  exposePin(
    type: IO,
    pinId: string,
    subPinId: string,
    subPinSpec: GraphSubPinSpec,
    ...flags: any[]
  ): void
  coverPin(type: IO, pinId: string, subPinId: string, ...extra: any[]): void
  coverPinSet(type: IO, pinId: string, ...extra: any): void
  plugPin(
    type: IO,
    pinId: string,
    subPinId: string,
    subPinSpec: GraphSubPinSpec,
    ...extra: any[]
  ): void
  unplugPin(type: IO, pinId: string, subPinId: string, ...extra: any[]): void
  setPinSetId(type: IO, pinId: string, newPinId: string): void
  setPinSetFunctional(type: IO, name: string, functional: boolean): void
  setPinSetDefaultIgnored(type: IO, name: string, ignored: boolean): void
  setUnitSize(unitId: string, width: number, height: number): void
  setSubComponentSize(unitId: string, width: number, height: number): void
  setComponentSize(unitId: string, width: number, height: number): void
  setUnitPinSetId(
    unitId: string,
    type: IO,
    pinId: string,
    newPinId: string,
    ...extra: any[]
  ): void
  setUnitPinConstant(
    unitId: string,
    type: IO,
    pinId: string,
    constant: boolean,
    ...extra: any[]
  ): void
  setUnitPinIgnored(
    unitId: string,
    type: IO,
    pinId: string,
    ignored: boolean
  ): void
  setUnitPinData(
    unitId: string,
    type: IO,
    pinId: string,
    data: any,
    ...extra: any[]
  ): void
  setMergeData(mergeId: string, data: any, ...extra: any[]): void
  setUnitId(
    unitId: string,
    newUnitId: string,
    name: string,
    specId: string
  ): void
  setMetadata(path: string[], data: any): void
  setUnitMetadata(unitId: string, path: string[], data: any): void
  setUnitPinMetadata(
    unitId: string,
    type: IO,
    pinId: string,
    path: string[],
    data: any
  ): void
  setPinMetadata(type: IO, pinId: string, path: string[], data: any): void

  moveSubgraphInto(...args: G_MoveSubgraphIntoArgs): void
  moveSubgraphOutOf(...args: G_MoveSubgraphIntoArgs): void

  moveSubComponentRoot(
    subComponentId: string | null,
    children: string[],
    slotMap: Dict<string>,
    index: number
  ): void
  reorderSubComponent(
    parentId: string | null,
    childId: string,
    to: number
  ): void

  setPlugData(type: IO, pinId: string, subPinId: string, data: any): void
  setName(name: string): void
  bulkEdit(actions: Action[]): void
  setFork(fork: boolean, ...extra: any[]): void
  fork(): void
  act(action: Action, fork: boolean, bubble: boolean, propagate: boolean): void
}

export type G_J = {}

export type G_EE = {
  fork: [string, GraphSpec, boolean, string[]]
  element: [string[]]
  not_element: [string[]]

  before_remove_unit: [string, Unit, string[]]
  before_add_unit: [string, Unit, string[]]
  before_add_merge: [string, GraphMergeSpec, Merge, string[]]
  before_remove_merge: [string, GraphMergeSpec, Merge, string[]]

  set_name: [string, string[], string]
  set_exposed_sub_pin: [IO, string, string, Pin, PinOpt, string[], string]
  expose_pin_set: [IO, string, GraphPinSpec, any, string[], string]
  cover_pin_set: [IO, string, GraphPinSpec, any, string[], string]
  expose_pin: [IO, string, string, GraphSubPinSpec, string[], string]
  plug_pin: [IO, string, string, GraphSubPinSpec, string[], string]
  cover_pin: [IO, string, string, GraphSubPinSpec, string[], string]
  unplug_pin: [IO, string, string, GraphSubPinSpec, string[], string]
  set_pin_set_functional: [IO, string, boolean, string[], string]
  set_pin_set_default_ignored: [IO, string, boolean, string[], string]

  add_unit: [string, UnitBundleSpec, Unit, string[], string]
  remove_unit: [string, UnitBundleSpec, Unit, string[], string]
  remove_unit_from_merge: [string, string, string[], string]
  add_merge: [string, GraphMergeSpec, Merge, string[], string]

  add_pin_to_merge: [string, string, IO, string, string[], string]
  remove_merge: [string, GraphMergeSpec, Merge, string[], string]
  remove_pin_from_merge: [string, string, IO, string, string[], string]
  merge_merges: [string[], string[], string]
  move_sub_component_root: [
    {
      parentId: string | null
      prevParentIdMap: Dict<string>
      children: string[]
      index: number
      slotMap: Dict<string>
      prevSlotMap: Dict<string>
    },
    string[],
    string,
  ]
  reorder_sub_component: [
    { parentId: string | null; childId: string; from: number; to: number },
    string[],
    string,
  ]
  move_subgraph_into: [...G_MoveSubgraphIntoArgs, string[], string]
  move_subgraph_out_of: [...G_MoveSubgraphIntoArgs, string[], string]
  explode_unit: [string, Dict<string>, Dict<string>, string[], string]
  set_unit_pin_constant: [string, IO, string, boolean, any, string[], string]
  set_unit_pin_ignored: [string, IO, string, boolean, string[], string]
  set_unit_pin_data: [string, IO, string, any, string[], string]
  set_unit_pin_set_id: [string, IO, string, string, string[], string]
  set_plug_pin_data: [IO, string, string, string[], string]
  remove_unit_pin_data: [string, IO, string, any, string[], string]
  set_unit_pin_functional: [string, IO, string, boolean, string[], string]
  set_metadata: [string[], any, string[], string]
  set_pin_metadata: [IO, string, string[], any, string[], string]
  set_unit_metadata: [string, string[], any, string[], string]
  set_unit_pin_metadata: [string, IO, string, string[], any, string[], string]
  component_append: [string, GraphUnitSpec, string[], string]
  component_remove: [string, string[], string]
  set_pin_set_id: [IO, string, string, GraphPinSpec, string[], string]
  set_unit_id: [string, string, string, string, string[], string]
  set_unit_size: [string, number, number, string[], string]
  set_sub_component_size: [string, number, number, string[], string]
  set_component_size: [number, number, string[], string]
  bulk_edit: [Action[], string[], string]
  set_slot_id: [string, string | null, string, string | null, string[], string]
  set_fork: [boolean, string[], string]
  edit: any[]
  destroy: [string[]]
}
