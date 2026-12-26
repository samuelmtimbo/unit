import { Classes, Specs } from '../..'
import { Graph } from '../../../Class/Graph'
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
  GraphMoveSubGraphData,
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
import { BundleOpt, Unit } from '../../../Class/Unit'
import { unitBundleSpec } from '../../../bundle'
import { GraphMoment } from '../../../debug/GraphMoment'
import { Moment } from '../../../debug/Moment'
import { watchGraph } from '../../../debug/graph/watchGraph'
import { watchUnit } from '../../../debug/watchUnit'
import {
  ADD_UNIT,
  ADD_UNIT_SPEC,
  MOVE_SUBGRAPH_INTO,
  MOVE_SUBGRAPH_OUT_OF,
  SET_UNIT_PIN_DATA,
} from '../../../spec/actions/G'
import { evaluate } from '../../../spec/evaluate'
import {
  evaluateGraphUnitSpec,
  evaluateSpec,
} from '../../../spec/evaluate/evaluateBundleSpec'
import { evaluateMemorySpec } from '../../../spec/evaluate/evaluateMemorySpec'
import { evaluateDataValue } from '../../../spec/evaluateDataValue'
import { resolveDataRef } from '../../../spec/resolveDataValue'
import { stringify } from '../../../spec/stringify'
import {
  stringifyDataObj,
  stringifyPinData,
} from '../../../spec/stringifyPinData'
import {
  stringifyGraphSpecData,
  stringifyGraphUnitSpecData,
} from '../../../spec/stringifySpec'
import forEachValueKey from '../../../system/core/object/ForEachKeyValue/f'
import { clone } from '../../../util/clone'
import { keys } from '../../../util/object'
import { weakMerge, weakReadMerge } from '../../../weakMerge'
import { Action } from '../../Action'
import { BundleSpec } from '../../BundleSpec'
import { Callback } from '../../Callback'
import { Dict } from '../../Dict'
import { IO } from '../../IO'
import { Key } from '../../Key'
import { UnitBundleSpec } from '../../UnitBundleSpec'
import { Unlisten } from '../../Unlisten'
import { $Component } from './$Component'
import { $G, $G_C, $G_G, $G_R, $G_W } from './$G'
import { $U } from './$U'
import { Async } from './Async'

function call(
  graph: Graph,
  method: string,
  fork: boolean,
  bubble: boolean,
  id: string,
  ...args: any[]
) {
  const { global } = graph.__system

  let result: any

  if (fork) {
    result = graph[method].call(graph, ...args, fork, bubble, id)
  } else {
    const all = { ...global.graph[graph.id] }

    delete all[graph.__global_id]

    const specBefore = graph.getSpec()

    const spec_ = clone(specBefore)

    result = graph[method].call(graph, ...args, fork, bubble, id)

    const specAfter = graph.getSpec()

    for (const globalId in all) {
      const sibling = all[globalId] as Graph

      sibling[method].call(
        weakReadMerge(sibling, {
          _spec: clone(spec_),
        }),
        ...args,
        fork,
        bubble,
        id
      )

      sibling.setSpec(specAfter)
    }

    graph.__system.setSpec(specAfter.id, specAfter)
  }

  return result
}

export const AsyncGGet = (graph: Graph): $G_G => {
  const obj: $G_G = {
    $getBundle(opt: BundleOpt, callback: Callback<BundleSpec>): void {
      const bundle = graph.getBundleSpec(opt)

      const { spec } = bundle

      stringifyGraphSpecData(spec)

      callback && callback(bundle)
    },

    $getUnitPinData(
      { unitId, type, pinId }: { unitId: string; type: IO; pinId: string },
      callback: (data: { input: Dict<any>; output: Dict<any> }) => void
    ): void {
      const state = graph.getUnitData(unitId, type, pinId)
      callback && callback(state)
    },

    $getGraphData(
      data: {},
      callback: Callback<{
        children: Dict<any>
        pin: Dict<any>
        err: Dict<string | null>
        merge: Dict<any>
      }>
    ): void {
      const children = graph.getGraphChildren()
      const err = graph.getGraphErr()
      const units = graph.getUnits()

      const pin = {}

      forEachValueKey(units, (unit: Unit, unitId: Key) => {
        const unitPinData = unit.getPinsData()

        const _unitPinData = stringifyPinData(unitPinData)

        pin[unitId] = _unitPinData
      })

      const merge_ = graph.getGraphMergeInputData()

      const merge = {}

      for (const mergeId in merge_) {
        const data = merge_[mergeId]
        Performance
        if (data === undefined) {
          merge[mergeId] = undefined
        } else {
          merge[mergeId] = stringify(data)
        }
      }

      callback && callback({ children, err, pin, merge })
    },

    $getGraphChildren({}: {}, callback: (state: Dict<any>) => void) {
      const children = graph.getGraphChildren()
      callback && callback(children)
    },

    $getGraphErr({}: {}, callback: (data: Dict<string | null>) => void): void {
      const state = graph.getGraphErr()
      callback && callback(state)
    },

    $getGraphPinData({}: {}, callback: (data: Dict<any>) => void): void {
      const pinData = {}

      const units = graph.getUnits()

      forEachValueKey(units, (unit: Unit, unitId: Key) => {
        const unitPinData = unit.getPinsData()

        const _unitPinData = stringifyPinData(unitPinData, true)

        pinData[unitId] = _unitPinData
      })

      callback && callback(pinData)
    },

    $getGraphMergeInputData({}: {}, callback: (data: Dict<any>) => void): void {
      const mergeData = graph.getGraphMergeInputData()
      const _mergeData = stringifyDataObj(mergeData)
      callback && callback(_mergeData)
    },

    $getUnitInputData(
      { unitId }: { unitId: string },
      callback: (data: Dict<any>) => void
    ): void {
      const state = graph.getUnitInputData(unitId)
      callback && callback(state)
    },
  }

  return obj
}

export const AsyncGCall = (graph: Graph): $G_C => {
  const obj: $G_C = {
    $setUnitId(
      {
        unitId,
        newUnitId,
        name,
        specId,
        fork = true,
        bubble = true,
      }: GraphSetUnitIdData,
      callback: Callback,
      id: string
    ): void {
      call(
        graph,
        'setUnitId',
        fork,
        bubble,
        id,
        unitId,
        newUnitId,
        name,
        specId
      )

      callback && callback()
    },

    $setUnitPinData(
      {
        unitId,
        pinId,
        type,
        data,
        fork = true,
        bubble = true,
      }: GraphSetUnitPinDataData,
      callback: Callback,
      id: string
    ): void {
      const { specs, classes } = graph.__system

      data = evaluate(data, specs, classes)

      call(
        graph,
        'setUnitPinData',
        fork,
        bubble,
        id,
        unitId,
        type,
        pinId,
        data,
        undefined,
        undefined
      )

      callback && callback()
    },

    $removeUnitPinData(
      {
        unitId,
        type,
        pinId,
        fork = true,
        bubble = true,
      }: GraphRemoveUnitPinDataData,
      callback: Callback,
      id: string
    ): void {
      call(
        graph,
        'removeUnitPinData',
        fork,
        bubble,
        id,
        unitId,
        type,
        pinId,
        undefined
      )

      callback && callback()
    },

    $addUnit(
      {
        unitId,
        bundle,
        parentId,
        fork = true,
        bubble = true,
      }: GraphAddUnitData,
      callback: Callback,
      id: string
    ): void {
      const { specs, classes } = graph.__system

      const {
        unit: { memory = {} },
      } = bundle

      evaluateMemorySpec(memory, specs, classes)

      call(
        graph,
        'addUnitSpec',
        fork,
        bubble,
        id,
        unitId,
        bundle,
        parentId,
        undefined
      )

      callback && callback()
    },

    $removeUnit(
      { unitId, take, fork = true, bubble = true }: GraphRemoveUnitData,
      callback: Callback,
      id: string
    ) {
      call(
        graph,
        'removeUnit',
        fork,
        bubble,
        id,
        unitId,
        undefined,
        take,
        undefined
      )

      callback && callback()
    },

    $exposePinSet(
      {
        type,
        pinId,
        pinSpec,
        data,
        fork = true,
        bubble = true,
      }: GraphExposePinSetData,
      callback: Callback,
      id: string
    ) {
      const data_ =
        data && evaluate(data, graph.__system.specs, graph.__system.classes)

      call(
        graph,
        'exposePinSet',
        fork,
        bubble,
        id,
        type,
        pinId,
        pinSpec,
        data_,
        undefined,
        undefined
      )

      callback && callback()
    },

    $coverPinSet(
      { type, pinId, fork = true, bubble = true }: GraphCoverPinSetData,
      callback: Callback,
      id: string
    ) {
      call(
        graph,
        'coverPinSet',
        fork,
        bubble,
        id,
        type,
        pinId,
        undefined,
        undefined
      )

      callback && callback()
    },

    $exposePin(
      {
        type,
        pinId,
        subPinId,
        subPinSpec,
        pinSpec,
        fork = true,
        bubble = true,
      }: GraphExposePinData,
      callback: Callback,
      id: string
    ) {
      call(
        graph,
        'exposePin',
        fork,
        bubble,
        id,
        type,
        pinId,
        subPinId,
        subPinSpec,
        pinSpec,
        undefined,
        undefined
      )

      callback && callback()
    },

    $coverPin(
      { type, pinId, subPinId, fork = true, bubble = true }: GraphCoverPinData,
      callback: Callback,
      id: string
    ) {
      call(graph, 'coverPin', fork, bubble, id, type, pinId, subPinId)

      callback && callback()
    },

    $plugPin(
      {
        type,
        pinId,
        subPinId,
        subPinSpec,
        fork = true,
        bubble = true,
      }: GraphPlugPinData,
      callback: Callback,
      id: string
    ) {
      call(
        graph,
        'plugPin',
        fork,
        bubble,
        id,
        type,
        pinId,
        subPinId,
        subPinSpec,
        undefined,
        undefined,
        undefined
      )

      callback && callback()
    },

    $unplugPin(
      {
        type,
        pinId,
        subPinId,
        take,
        fork = true,
        bubble = true,
      }: GraphUnplugPinData,
      callback: Callback,
      id: string
    ) {
      call(
        graph,
        'unplugPin',
        fork,
        bubble,
        id,
        type,
        pinId,
        subPinId,
        true,
        take
      )

      callback && callback()
    },

    $exposeUnitPinSet(
      {
        unitId,
        type,
        pinId,
        pinSpec,
        fork = true,
        bubble = true,
      }: GraphExposeUnitPinSetData,
      callback: Callback,
      id: string
    ) {
      const unit = graph.getUnit(unitId) as Graph

      call(
        unit,
        'exposePinSet',
        fork,
        bubble,
        id,
        type,
        pinId,
        pinSpec,
        undefined,
        undefined,
        undefined
      )

      callback && callback()
    },

    $coverUnitPinSet(
      {
        unitId,
        type,
        pinId,
        fork = true,
        bubble = true,
      }: GraphCoverUnitPinSetData,
      callback: Callback,
      id: string
    ) {
      const unit = graph.getUnit(unitId) as Graph

      call(unit, 'coverPinSet', fork, bubble, id, type, pinId)

      callback && callback()
    },

    $setPinSetId(
      {
        type,
        pinId,
        newPinId,
        fork = true,
        bubble = true,
      }: GraphSetPinSetIdData,
      callback: Callback,
      id: string
    ): void {
      call(
        graph,
        'setPinSetId',
        fork,
        bubble,
        id,
        type,
        pinId,
        newPinId,
        undefined
      )

      callback && callback()
    },

    $setPinSetFunctional(
      {
        type,
        pinId,
        functional,
        fork = true,
        bubble = true,
      }: GraphSetPinSetFunctionalData,
      callback: Callback,
      id: string
    ) {
      call(
        graph,
        'setPinSetFunctional',
        fork,
        bubble,
        id,
        type,
        pinId,
        functional
      )

      callback && callback()
    },

    $setUnitPinConstant(
      {
        unitId,
        type,
        pinId,
        constant,
        fork = true,
        bubble = true,
      }: GraphSetUnitPinConstantData,
      callback: Callback,
      id: string
    ): void {
      call(
        graph,
        'setUnitPinConstant',
        fork,
        bubble,
        id,
        unitId,
        type,
        pinId,
        constant,
        true
      )

      callback && callback()
    },

    $setUnitPinIgnored(
      {
        unitId,
        type,
        pinId,
        ignored,
        fork = true,
        bubble = true,
      }: GraphSetUnitPinIgnoredData,
      callback: Callback,
      id: string
    ): void {
      call(
        graph,
        'setUnitPinIgnored',
        fork,
        bubble,
        id,
        unitId,
        type,
        pinId,
        ignored
      )

      callback && callback()
    },

    $setUnitPinSetId(
      {
        unitId,
        type,
        pinId,
        newPinId,
        fork = true,
        bubble = true,
      }: GraphSetUnitPinSetIdData,
      callback: Callback,
      id: string
    ): void {
      call(
        graph,
        'setUnitPinSetId',
        fork,
        bubble,
        id,
        unitId,
        type,
        pinId,
        newPinId
      )

      callback && callback()
    },

    $setPlugData(
      {
        type,
        pinId,
        subPinId,
        data,
        fork = true,
        bubble = true,
      }: GraphSetPlugDataData,
      callback: Callback,
      id: string
    ) {
      const { specs, classes } = graph.__system

      const _data = evaluate(data, specs, classes)

      call(graph, 'setPlugData', fork, bubble, id, type, pinId, subPinId, _data)

      callback && callback()
    },

    $addMerge(
      { mergeId, mergeSpec, fork = true, bubble = true }: GraphAddMergeData,
      callback: Callback,
      id: string
    ) {
      call(
        graph,
        'addMerge',
        fork,
        bubble,
        id,
        mergeSpec,
        mergeId,
        undefined,
        undefined
      )

      callback && callback()
    },

    $removeMerge(
      { mergeId, take, fork = true, bubble = true }: GraphRemoveMergeData,
      callback: Callback,
      id: string
    ) {
      call(graph, 'removeMerge', fork, bubble, id, mergeId, undefined, take)

      callback && callback()
    },

    $addPinToMerge(
      {
        mergeId,
        unitId,
        type,
        pinId,
        fork = true,
        bubble = true,
      }: GraphAddPinToMergeData,
      callback: Callback,
      id: string
    ): void {
      call(
        graph,
        'addPinToMerge',
        fork,
        bubble,
        id,
        mergeId,
        unitId,
        type,
        pinId,
        undefined,
        undefined
      )

      callback && callback()
    },

    $removePinFromMerge(
      {
        mergeId,
        unitId,
        type,
        pinId,
        take,
        fork = true,
        bubble = true,
      }: GraphRemovePinFromMergeData,
      callback: Callback,
      id: string
    ): void {
      call(
        graph,
        'removePinFromMerge',
        fork,
        bubble,
        id,
        mergeId,
        unitId,
        type,
        pinId,
        true,
        take
      )

      callback && callback()
    },

    $setMetadata(
      { path_, value, fork = true, bubble = true }: GraphSetMetadataData,
      callback: Callback,
      id: string
    ): void {
      call(graph, 'setMetadata', fork, bubble, id, path_, value)

      callback && callback()
    },

    $setUnitMetadata(
      {
        unitId,
        path_,
        value,
        fork = true,
        bubble = true,
      }: GraphSetUnitMetadataData,
      callback: Callback,
      id: string
    ): void {
      call(graph, 'setUnitMetadata', fork, bubble, id, unitId, path_, value)

      callback && callback()
    },

    $setUnitPinMetadata(
      {
        unitId,
        type,
        pinId,
        path_,
        value,
        fork = true,
        bubble = true,
      }: GraphSetUnitPinMetadataData,
      callback: Callback,
      id: string
    ): void {
      call(
        graph,
        'setUnitPinMetadata',
        fork,
        bubble,
        id,
        unitId,
        type,
        pinId,
        path_,
        value
      )

      callback && callback()
    },

    $setPinMetadata(
      {
        type,
        pinId,
        path_,
        value,
        fork = true,
        bubble = true,
      }: GraphSetPinMetadataData,
      callback: Callback,
      id: string
    ): void {
      call(graph, 'setPinMetadata', fork, bubble, id, type, pinId, path_, value)

      callback && callback()
    },

    $reorderSubComponent(
      {
        parentId,
        childId,
        to,
        fork = true,
        bubble = true,
      }: GraphReorderSubComponentData,
      callback: Callback,
      id: string
    ) {
      call(
        graph,
        'reorderSubComponent',
        fork,
        bubble,
        id,
        parentId,
        childId,
        to
      )

      callback && callback()
    },

    $moveSubComponentRoot(
      {
        parentId,
        children,
        slotMap,
        index,
        fork = true,
        bubble = true,
      }: GraphMoveSubComponentRootData,
      callback: Callback,
      id: string
    ): void {
      call(
        graph,
        'moveSubComponentRoot',
        fork,
        bubble,
        id,
        parentId,
        children,
        slotMap,
        index,
        undefined
      )

      callback && callback()
    },

    $moveSubgraphInto(
      data: GraphMoveSubGraphIntoData,
      callback: Callback,
      id: string
    ): void {
      const { specs, classes } = graph.__system

      evalMoveSubgraph(specs, classes, data)

      const {
        graphId,
        selection,
        moves,
        mapping,
        fork = true,
        bubble = true,
      } = data

      call(
        graph,
        'moveSubgraphInto',
        fork,
        bubble,
        id,
        selection,
        graphId,
        moves,
        mapping
      )

      callback && callback()
    },

    $moveSubgraphOutOf(
      data: GraphMoveSubGraphIntoData,
      callback: Callback,
      id: string
    ): void {
      const { specs, classes } = graph.__system

      evalMoveSubgraph(specs, classes, data)

      const {
        graphId,
        selection,
        moves,
        mapping,
        fork = true,
        bubble = true,
      } = data

      call(
        graph,
        'moveSubgraphOutOf',
        fork,
        bubble,
        id,
        selection,
        graphId,
        moves,
        mapping
      )

      callback && callback()
    },

    $bulkEdit(data: GraphBulkEditData, callback: Callback, id: string) {
      const { specs, classes } = graph.__system

      evalBulkEdit(specs, classes, data)

      const { actions, fork = true, bubble = true } = data

      call(graph, 'bulkEdit', fork, bubble, id, actions, undefined)

      callback && callback()
    },

    $setMergeData(
      { mergeId, data }: GraphSetMergeDataData,
      callback: Callback,
      id: string
    ): void {
      const system = graph.__system

      const { specs, classes } = system

      const _data = evaluate(data, specs, classes)

      graph.setMergeData(mergeId, _data)

      callback && callback()
    },

    $removeMergeData(
      { mergeId }: GraphRemoveMergeDataData,
      callback: Callback,
      id: string
    ): void {
      graph.removeMergeData(mergeId)

      callback && callback()
    },

    $takeUnitErr(
      { unitId }: GraphTakeUnitErrData,
      callback: Callback,
      id: string
    ): void {
      graph.takeUnitErr(unitId)

      callback && callback()
    },

    $setPinSetDefaultIgnored(
      {
        type,
        pinId,
        defaultIgnored,
        fork,
        bubble,
      }: GraphSetPinSetDefaultIgnoredData,
      callback: Callback,
      id: string
    ): void {
      call(
        graph,
        'setPinSetDefaultIgnored',
        fork,
        bubble,
        id,
        type,
        pinId,
        defaultIgnored
      )

      callback && callback()
    },

    $setFork: function (
      { fork }: GraphSetForkData,
      callback: Callback,
      id: string
    ): void {
      call(graph, 'setFork', undefined, undefined, id, fork)

      callback && callback()
    },

    $setSlotId: function (
      {
        subComponentId,
        slotName,
        fork = true,
        bubble = true,
      }: GraphSetSlotIdData,
      callback: Callback,
      id: string
    ): void {
      call(graph, 'setSlotId', fork, bubble, id, subComponentId, slotName)

      callback && callback()
    },
  }

  return obj
}

export const AsyncGWatch = (graph: Graph): $G_W => {
  return {
    $watchGraph(
      { events }: { events: string[] },
      callback: (moment: GraphMoment) => void
    ): Unlisten {
      return watchGraph(graph, callback, events)
    },

    $watchUnit(
      { unitId, events }: { unitId: string; events: string[] },
      callback: (moment: Moment) => void
    ): Unlisten {
      const unit = graph.getUnit(unitId)
      return watchUnit(unit, callback, events)
    },

    $watchGraphUnit(
      { unitId, events }: { unitId: string; events: string[] },
      callback: (moment: GraphMoment) => void
    ): Unlisten {
      const graph = this.refUnit(unitId) as Graph
      return watchGraph(graph, callback, events)
    },

    $watchUnitPath(
      { path, events }: { path: string[]; events: string[] },
      callback: Callback<any>
    ): Unlisten {
      const unit = graph.getUnitByPath(path)
      return watchUnit(unit, callback, events)
    },

    $watchGraphUnitPath(
      { path, events }: { path: string[]; events: string[] },
      callback: Callback<any>
    ): Unlisten {
      const unit = graph.getUnitByPath(path) as Graph
      return watchGraph(unit, callback, events)
    },
  }
}

export const AsyncGRef = (graph: Graph): $G_R => {
  return {
    $refUnit({ unitId, __ }: { unitId: string; __: string[] }): $U {
      const unit = graph.getUnit(unitId)

      const $unit = Async(unit, __, graph.__system.async)

      return $unit
    },

    $refSubComponent({
      unitId,
      __,
    }: {
      unitId: string
      __: string[]
    }): $Component {
      const unit = graph.getUnit(unitId)

      const $unit = Async(unit, __, graph.__system.async)

      return $unit
    },
  }
}

export const AsyncG = (graph: Graph): $G => {
  return {
    ...AsyncGGet(graph),
    ...AsyncGWatch(graph),
    ...AsyncGCall(graph),
    ...AsyncGRef(graph),
  }
}

export function evalBulkEdit(
  specs: Specs,
  classes: Classes,
  data: GraphBulkEditData
) {
  data.actions = data.actions.map((action) => {
    action = clone(action)

    if (action.data.data) {
      const dataRef = evaluateDataValue(action.data.data, specs, classes)

      action.data.data = resolveDataRef(dataRef, specs, classes)
    }

    if (action.type === ADD_UNIT || action.type === ADD_UNIT_SPEC) {
      let { unitId, bundle } = action.data as GraphAddUnitData

      const { unit } = bundle as UnitBundleSpec

      const specs_ = weakMerge(specs, bundle.specs ?? {})

      const { id } = unit

      if (!specs[id] && !bundle.specs?.[id]) {
        bundle.specs = bundle.specs ?? {}

        const spec = {
          name: `${unitId}`,
          id,
          inputs: {},
          outputs: {},
        }

        const { input = {}, output = {} } = unit

        for (const name in input) {
          spec.inputs[name] = {
            plug: {
              '0': {},
            },
          }
        }
        for (const name in output) {
          spec.outputs[name] = {
            plug: {
              '0': {},
            },
          }
        }

        bundle.specs[id] = spec
      }

      bundle = unitBundleSpec({ id }, weakMerge(specs, bundle.specs ?? {}))

      evaluateGraphUnitSpec(unit, specs_, classes)

      for (const specId in bundle.specs) {
        const spec = bundle.specs[specId]

        evaluateSpec(spec, specs_, classes)
      }
    } else if (
      action.type === MOVE_SUBGRAPH_INTO ||
      action.type === MOVE_SUBGRAPH_OUT_OF
    ) {
      evalMoveSubgraph(specs, classes, action.data)
    }

    return action
  })
}

export function evalMoveSubgraph(
  specs: Specs,
  classes: Classes,
  data: GraphMoveSubGraphData
) {
  data.moves = data.moves.map((move) => {
    if (move.action.type === SET_UNIT_PIN_DATA) {
      move.action.data.data = evaluate(move.action.data.data, specs, classes)
    }

    return move
  })
}

export function stringifyBulkEdit(
  data: GraphBulkEditData,
  callback: Callback,
  id: string
) {
  data.actions = stringifyBulkEditActions(data.actions)
}

export function stringifyBulkEditActions(actions: Action[]) {
  return actions.map((action) => {
    action = clone(action)

    if (action.data.data) {
      action.data.data = stringify(action.data.data)
    }

    if (action.type === ADD_UNIT_SPEC) {
      const { bundle } = action.data
      const { unit, specs = {} } = bundle

      stringifyGraphUnitSpecData(unit)

      for (const specId of keys(specs)) {
        const spec = specs[specId]

        stringifyGraphSpecData(spec)
      }
    } else if (
      action.type === MOVE_SUBGRAPH_INTO ||
      action.type === MOVE_SUBGRAPH_OUT_OF
    ) {
      stringifyMoveSubgraph(action.data)
    }

    return action
  })
}

export function stringifyMoveSubgraph(data: GraphMoveSubGraphData) {
  data.moves = data.moves.map((move) => {
    if (move.action.type === SET_UNIT_PIN_DATA) {
      move.action.data.data = stringify(move.action.data.data)
    }

    return move
  })
}
