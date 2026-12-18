import {
  GraphAddMergeData,
  GraphAddPinToMergeData,
  GraphAddUnitData,
  GraphBulkEditData,
  GraphCoverPinData,
  GraphCoverPinSetData,
  GraphCoverUnitPinSetData,
  GraphExposePinData,
  GraphExposePinSetData,
  GraphExposeUnitPinSetData,
  GraphMoveSubComponentRootData,
  GraphMoveSubGraphIntoData,
  GraphPlugPinData,
  GraphRemoveMergeData,
  GraphRemoveMergeDataData,
  GraphRemovePinFromMergeData,
  GraphRemoveUnitData,
  GraphRemoveUnitPinDataData,
  GraphReorderSubComponentData,
  GraphSetForkData,
  GraphSetMergeDataData,
  GraphSetMetadataData,
  GraphSetPinMetadataData,
  GraphSetPinSetDefaultIgnoredData,
  GraphSetPinSetFunctionalData,
  GraphSetPinSetIdData,
  GraphSetPlugDataData,
  GraphSetSlotIdData,
  GraphSetUnitIdData,
  GraphSetUnitMetadataData,
  GraphSetUnitPinConstantData,
  GraphSetUnitPinDataData,
  GraphSetUnitPinIgnoredData,
  GraphSetUnitPinMetadataData,
  GraphSetUnitPinSetIdData,
  GraphTakeUnitErrData,
  GraphUnplugPinData,
} from '../../../Class/Graph/interface'
import { BundleSpec } from '../../BundleSpec'
import { Callback } from '../../Callback'
import { Dict } from '../../Dict'
import { Unlisten } from '../../Unlisten'
import { $Component } from './$Component'
import { $U } from './$U'

export const G_METHOD_GET = [
  'getPinData',
  'getInputData',
  'getUnitPinData',
  'getGraphChildren',
  'getGraphPinData',
  'getGraphData',
  'getGraphErr',
  'getGraphMergeInputData',
  'getUnitInputData',
  'getUnitBundleSpec',
  'getSpec',
  'getBundle',
]

export const G_METHOD_CALL = [
  'setFork',
  'addUnit',
  'addUnits',
  'removeUnit',
  'moveUnit',
  'exposePinSet',
  'coverPinSet',
  'exposePin',
  'coverPin',
  'plugPin',
  'unplugPin',
  'exposeUnitPinSet',
  'coverUnitPinSet',
  'setPinSetFunctional',
  'setPinSetDefaultIgnored',
  'setUnitId',
  'setUnitMetadata',
  'setUnitPinData',
  'setUnitPinConstant',
  'setUnitPinIgnored',
  'setUnitPinSetId',
  'setUnitPinSetMetadata',
  'setPinSetId',
  'addMerge',
  'removeMerge',
  'addMerges',
  'addPinToMerge',
  'removePinFromMerge',
  'mergeMerges',
  'setMetadata',
  'moveUnitInto',
  'appendRoot',
  'removeRoot',
  'appendParentRoot',
  'moveSubComponentRoot',
  'reorderSubComponent',
  'removeUnitPinData',
  'setMergeData',
  'removeMergeData',
  'takeUnitErr',
  'setUnitId',
  'moveSubgraphInto',
  'bulkEdit',
]

export const G_METHOD_WATCH = [
  'watchGraph',
  'watchUnit',
  'watchGraphUnit',
  'watchUnitPath',
  'watchGraphUnitPath',
]

export const G_METHOD_REF = ['refSubComponent', 'refUnit']

export interface $G_G {
  $getUnitPinData(
    data: {},
    callback: (data: { input: Dict<any>; output: Dict<any> }) => void
  ): void
  $getGraphData(
    data: {},
    callback: Callback<{
      children: Dict<any>
      pin: Dict<any>
      err: Dict<string | null>
      merge: Dict<any>
    }>
  ): void
  $getGraphChildren(data: {}, callback: (state: Dict<any>) => void)
  $getGraphPinData(data: {}, callback: (data: Dict<any>) => void): void
  $getGraphErr(data: {}, callback: (data: Dict<string | null>) => void): void
  $getGraphMergeInputData(data: {}, callback: (data: Dict<any>) => void): void
  $getUnitInputData(
    data: { unitId: string },
    callback: (data: Dict<any>) => void
  ): void
  $getBundle(
    data: { deep?: boolean; prune?: boolean },
    callback: Callback<BundleSpec>
  ): void
}

export interface $G_C {
  $setUnitPinData(
    data: GraphSetUnitPinDataData,
    callback: Callback,
    id?: string
  ): void
  $setUnitId(data: GraphSetUnitIdData, callback: Callback, id?: string): void
  $removeUnitPinData(
    data: GraphRemoveUnitPinDataData,
    callback: Callback,
    id?: string
  ): void
  $addUnit(data: GraphAddUnitData, callback: Callback, id?: string): void
  $removeUnit(data: GraphRemoveUnitData, callback: Callback, id?: string): void
  $exposePinSet(
    data: GraphExposePinSetData,
    callback: Callback,
    id?: string
  ): void
  $coverPinSet(
    data: GraphCoverPinSetData,
    callback: Callback,
    id?: string
  ): void
  $exposePin(data: GraphExposePinData, callback: Callback, id?: string): void
  $coverPin(data: GraphCoverPinData, callback: Callback, id?: string): void
  $plugPin(data: GraphPlugPinData, callback: Callback, id?: string): void
  $unplugPin(data: GraphUnplugPinData, callback: Callback, id?: string): void
  $setPlugData(
    data: GraphSetPlugDataData,
    callback: Callback,
    id?: string
  ): void
  $exposeUnitPinSet(
    data: GraphExposeUnitPinSetData,
    callback: Callback,
    id?: string
  ): void
  $coverUnitPinSet(
    data: GraphCoverUnitPinSetData,
    callback: Callback,
    id?: string
  ): void
  $setPinSetId(
    data: GraphSetPinSetIdData,
    callback: Callback,
    id?: string
  ): void
  $setPinSetDefaultIgnored(
    data: GraphSetPinSetDefaultIgnoredData,
    callback: Callback,
    id?: string
  ): void
  $setPinSetFunctional(
    data: GraphSetPinSetFunctionalData,
    callback: Callback,
    id?: string
  ): void
  $addMerge(data: GraphAddMergeData, callback: Callback, id?: string): void
  $removeMerge(
    data: GraphRemoveMergeData,
    callback: Callback,
    id?: string
  ): void
  $setUnitPinSetId(
    data: GraphSetUnitPinSetIdData,
    callback: Callback,
    id?: string
  ): void
  $setUnitPinConstant(
    data: GraphSetUnitPinConstantData,
    callback: Callback,
    id?: string
  ): void
  $setUnitPinIgnored(
    data: GraphSetUnitPinIgnoredData,
    callback: Callback,
    id?: string
  ): void
  $setMergeData(
    data: GraphSetMergeDataData,
    callback: Callback,
    id?: string
  ): void
  $removeMergeData(
    data: GraphRemoveMergeDataData,
    callback: Callback,
    id?: string
  ): void
  $addPinToMerge(
    data: GraphAddPinToMergeData,
    callback: Callback,
    id?: string
  ): void
  $removePinFromMerge(
    data: GraphRemovePinFromMergeData,
    callback: Callback,
    id?: string
  ): void
  $takeUnitErr(
    data: GraphTakeUnitErrData,
    callback: Callback,
    id?: string
  ): void
  $setMetadata(
    data: GraphSetMetadataData,
    callback: Callback,
    id?: string
  ): void
  $setUnitMetadata(
    data: GraphSetUnitMetadataData,
    callback: Callback,
    id?: string
  ): void
  $setUnitPinMetadata(
    data: GraphSetUnitPinMetadataData,
    callback: Callback,
    id?: string
  ): void
  $setPinMetadata(
    data: GraphSetPinMetadataData,
    callback: Callback,
    id?: string
  ): void
  $reorderSubComponent(
    data: GraphReorderSubComponentData,
    callback: Callback,
    id?: string
  ): void
  $moveSubComponentRoot(
    data: GraphMoveSubComponentRootData,
    callback: Callback,
    id?: string
  ): void
  $moveSubgraphInto(
    data: GraphMoveSubGraphIntoData,
    callback: Callback,
    id?: string
  ): void
  $moveSubgraphOutOf(
    data: GraphMoveSubGraphIntoData,
    callback: Callback,
    id?: string
  ): void
  $setSlotId(data: GraphSetSlotIdData, callback: Callback, id?: string): void
  $bulkEdit(data: GraphBulkEditData, callback: Callback, id?: string): void
  $setFork(data: GraphSetForkData, callback: Callback, id?: string): void
}

export interface $G_W {
  $watchGraph(data: { events: string[] }, callback: Callback<any>): Unlisten
  $watchUnit(
    data: { unitId: string; events: string[] },
    callback: Callback<any>
  ): Unlisten
  $watchGraphUnit(
    data: { unitId: string },
    callback: (moment: any) => void
  ): Unlisten
  $watchUnitPath(
    data: { path: string[]; events: string[] },
    callback: Callback<any>
  ): Unlisten
  $watchGraphUnitPath(
    data: { path: string[]; events: string[] },
    callback: Callback<any>
  ): Unlisten
}

export interface $G_R {
  $refSubComponent(data: { unitId: string; __: string[] }): $Component
  $refUnit(data: { unitId: string; __: string[]; detached?: boolean }): $U & any
}

export interface $G extends $G_G, $G_C, $G_W, $G_R {}
