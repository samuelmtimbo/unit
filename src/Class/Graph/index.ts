import { $ } from '../$'
import { DataRef } from '../../DataRef'
import { ObjectUpdateType } from '../../ObjectUpdateType'
import { Pin } from '../../Pin'
import { PinOpt } from '../../PinOpt'
import { Pins } from '../../Pins'
import { bundleSpec, unitBundleSpec } from '../../bundle'
import { snakeToCamel } from '../../client/id'
import { SELF } from '../../constant/SELF'
import { ComponentSetSlotMoment } from '../../debug/ComponentSetSlotMoment'
import { GRAPH_EVENT_TO_EXTRACT } from '../../debug/graph/watchGraphInternal'
import { deepSet_ } from '../../deepSet'
import { CodePathNotImplementedError } from '../../exception/CodePathNotImplemented'
import { MergeNotFoundError } from '../../exception/MergeNotFoundError'
import { ReadOnlyError } from '../../exception/ObjectReadOnly'
import { UnitNotFoundError } from '../../exception/UnitNotFoundError'
import { processAction } from '../../spec/actions/G'
import { cloneUnitClass } from '../../spec/cloneUnit'
import { evaluateData, evaluateDataValue } from '../../spec/evaluateDataValue'
import { fromBundle } from '../../spec/fromBundle'
import { bundleFromId } from '../../spec/fromId'
import { applyUnitDefaultIgnored } from '../../spec/fromSpec'
import {
  insertSubComponentChild,
  removeRoot,
  removeSubComponentChild,
} from '../../spec/reducers/component'
import {
  coverPin,
  coverPinSet,
  exposePinSet,
  plugPin,
  removeMerge,
  removePinFromMerge,
  removeSlot,
  removeUnitPinData,
  renameUnitInMerges,
  renameUnitPin,
  setComponentSize,
  setPinSetDefaultIgnored,
  setPinSetFunctional,
  setPinSetId,
  setSlotId,
  setSubComponentSize,
  setUnitPinConstant,
  setUnitPinData,
  setUnitSize,
  unplugPin,
} from '../../spec/reducers/spec'
import { stringify } from '../../spec/stringify'
import { unitFromBundleSpec } from '../../spec/unitFromSpec'
import { isComponentSpec, removeBundleMetadata } from '../../spec/util'
import {
  getSubComponentParentId,
  getSubComponentParentIndex,
} from '../../spec/util/component'
import {
  findMergePlugOfType,
  findUnitMerges,
  findUnitPinPlug,
  findUnitPlugs,
  forEachInputOnMerge,
  forEachPinOnMerge,
  forEachPinOnMerges,
  getMergePinCount,
  getMergePinNodeId,
  getOutputNodeId,
  getPinNodeId,
  getPlugSpecs,
  hasMerge,
  hasMergePin,
  isMergeRef,
  isPinRef,
  isSelfPin,
  opposite,
} from '../../spec/util/spec'
import { System } from '../../system'
import forEachValueKey from '../../system/core/object/ForEachKeyValue/f'
import { keyCount } from '../../system/core/object/KeyCount/f'
import { keys } from '../../system/f/object/Keys/f'
import {
  GraphComponentSpec,
  GraphPinsSpec,
  GraphPlugOuterSpec,
  GraphSubComponentSpec,
  GraphSubPinSpec,
  GraphUnitOuterSpec,
  Spec,
} from '../../types'
import { Action } from '../../types/Action'
import { BundleSpec } from '../../types/BundleSpec'
import { Continue } from '../../types/Continue'
import { Dict } from '../../types/Dict'
import { GraphMergeSpec } from '../../types/GraphMergeSpec'
import { GraphMergesSpec } from '../../types/GraphMergesSpec'
import { GraphPinSpec } from '../../types/GraphPinSpec'
import { GraphSpec } from '../../types/GraphSpec'
import { GraphUnitMerges } from '../../types/GraphUnitMerges'
import { GraphUnitPlugs } from '../../types/GraphUnitPlugs'
import { GraphUnitSpec } from '../../types/GraphUnitSpec'
import { GraphUnitsSpec } from '../../types/GraphUnitsSpec'
import { IO } from '../../types/IO'
import { IOOf, forIOObjKV } from '../../types/IOOf'
import { UnitBundle } from '../../types/UnitBundle'
import { UnitBundleSpec } from '../../types/UnitBundleSpec'
import { Unlisten } from '../../types/Unlisten'
import { C, C_EE } from '../../types/interface/C'
import { Component_ } from '../../types/interface/Component'
import {
  G,
  G_EE,
  G_MoveSubgraphIntoArgs,
  GraphSelection,
} from '../../types/interface/G'
import { J } from '../../types/interface/J'
import { U, U_EE } from '../../types/interface/U'
import { UCGJEE } from '../../types/interface/UCGJEE'
import { Async } from '../../types/interface/async/Async'
import { forEach, insert, remove } from '../../util/array'
import { callAll } from '../../util/call/callAll'
import { clone } from '../../util/clone'
import {
  _keyCount,
  deepDelete,
  deepDestroy,
  deepGet,
  deepGetOrDefault,
  deepSet,
  forEachObjKV,
  getObjSingleKey,
  isEmptyObject,
  mapObjKV,
  omit,
  someObj,
} from '../../util/object'
import { weakMerge } from '../../weakMerge'
import { Component__ } from '../Component'
import { Element_ } from '../Element'
import Merge from '../Merge'
import { SnapshotOpt, Unit, UnitEvents } from '../Unit'
import { Memory } from '../Unit/Memory'
import { UnitRemovePinDataData, UnitTakeInputData } from '../Unit/interface'
import { WaitAll } from '../WaitAll'
import { MoveMapping } from './buildMoveMap'
import { Moves } from './buildMoves'
import {
  GraphAddMergeData,
  GraphAddPinToMergeData,
  GraphAddUnitData,
  GraphBulkEditData,
  GraphCoverPinData,
  GraphCoverPinSetData,
  GraphExposePinData,
  GraphExposePinSetData,
  GraphMoveSubComponentRootData,
  GraphMoveSubGraphIntoData,
  GraphMoveSubGraphOutOfData,
  GraphPlugPinData,
  GraphRemoveMergeData,
  GraphRemovePinFromMergeData,
  GraphRemoveUnitData,
  GraphRemoveUnitPinDataData,
  GraphReorderSubComponentData,
  GraphSetComponentSizeData,
  GraphSetMergeDataData,
  GraphSetMetadataData,
  GraphSetNameData,
  GraphSetPinMetadataData,
  GraphSetPinSetFunctionalData,
  GraphSetPinSetIdData,
  GraphSetUnitIdData,
  GraphSetUnitMetadataData,
  GraphSetUnitPinConstantData,
  GraphSetUnitPinDataData,
  GraphSetUnitPinIgnoredData,
  GraphSetUnitPinMetadataData,
  GraphSetUnitPinSetIdData,
  GraphSetUnitSizeData,
  GraphTakeUnitErrData,
  GraphUnplugPinData,
} from './interface'
import { moveSubgraph } from './moveSubgraph'

export type Graph_EE = G_EE & C_EE & U_EE

export type GraphEvents = UnitEvents<Graph_EE> & Graph_EE

export class Graph<I extends Dict<any> = any, O extends Dict<any> = any>
  extends Component__<I, O, GraphEvents>
  implements G<I, O>, U<I, O>, J<Dict<any>>
{
  __ = ['U', 'C', 'G', 'EE', 'J']

  private _element: boolean = false

  private _spec: GraphSpec

  private _unit: Dict<Unit> = {}

  private _merge: Record<string, Merge> = {}

  private _pipedFrom: {
    [output: string]: string
  } = {}

  private _pipedTo: {
    [input: string]: string
  } = {}

  private _errUnitIds: string[] = []

  private _pin: {
    [id: string]: Pin
  } = {}

  private _exposedPin: IOOf<Dict<Pin>> = {}
  private _exposedMerge: IOOf<Dict<Merge>> = {}
  private _exposedEmptySubPin: IOOf<Dict<Dict<Pin>>> = {
    input: {},
    output: {},
  }

  private _mergeToSelfUnit: Dict<string> = {}
  private _selfUniToMerge: Dict<string> = {}

  private _pinToMerge: Dict<IOOf<Dict<string>>> = {}

  private _branch: Dict<true> = {}

  private _mergePinCount: Dict<IOOf<number>> = {}

  private _unitToMerge: Dict<Set<string>> = {}
  private _unitToMergeCount: Dict<Dict<number>> = {}

  private _waitAll: IOOf<WaitAll> = {}

  private _plugUnlisten: IOOf<Dict<Dict<Unlisten>>> = {}

  private _removingUnit: Set<string>

  private _destroying: boolean

  constructor(
    spec: GraphSpec,
    branch: Dict<true> = {},
    system: System,
    id?: string,
    push?: boolean
  ) {
    if (!spec.id) {
      system.newSpec(spec, id)
    }

    super(
      {
        i: [],
        o: [],
      },
      {},
      system,
      spec.id
    )

    this._spec = spec

    const {
      inputs = {},
      outputs = {},
      units = {},
      merges = {},
      component = {},
      render = false,
    } = this._spec

    this._branch = branch

    this._waitAll = {
      input: new WaitAll<any>(this.__system),
      output: new WaitAll<any>(this.__system),
    }

    this._element = render

    this.addListener('reset', this._reset)
    this.addListener('play', this._play)
    this.addListener('pause', this._pause)
    this.addListener('destroy', this._destroy)
    this.addListener('take_err', this._takeErr)

    this._initUnits(units, push)
    this._initMerges(merges)
    this._initInputSets(inputs)
    this._initOutputSets(outputs)
    this._initSetComponent(component)

    const { global } = system

    this.register()

    deepSet_(global.graph, [this.id, this.__global_id], this)

    system.registerUnit(spec.id)
  }

  get<K extends string>(name: K): any {
    const unitId = name

    return this.getUnit(unitId)
  }

  set<K extends string>(name: K, data: any): void {
    throw new ReadOnlyError('graph')
  }

  delete<K extends string>(name: K): void {
    throw new ReadOnlyError('graph')
  }

  hasKey<K extends string>(name: K): boolean {
    return !!this._unit[name]
  }

  keys(): string[] {
    return keys(this._unit)
  }

  deepGet(path: string[]): any {
    if (path.length === 0) {
      return this
    }

    const [unitId, ...rest] = path

    const unit = this.getUnit(unitId)

    if (rest.length > 0) {
      if (!(unit instanceof Graph)) {
        throw new Error('deep unit is not a graph')
      }

      return unit.deepGet(rest)
    }

    return unit
  }

  deepHas(path: string[]): boolean {
    try {
      this.deepGet(path)

      return true
    } catch (err) {
      return false
    }
  }

  deepSet(path: string[], data: any): void {
    throw new ReadOnlyError('graph')
  }

  deepDelete(path: string[]): Promise<void> {
    throw new ReadOnlyError('graph')
  }

  subscribe(
    path: string[],
    key: string,
    listener: (
      type: ObjectUpdateType,
      path: string[],
      key: string,
      data: any
    ) => void
  ): Unlisten {
    throw new CodePathNotImplementedError()
  }

  private _onPinSetRenamed<
    T extends IO,
    K extends T extends 'input' ? keyof I : keyof O,
  >(type: T, name: K, newName: K, opt: PinOpt, newOpt: PinOpt) {
    // console.log('Graph', '_onPinSetRenamed', type, name, newName, opt, newOpt)

    const oppositeType = opposite(type)

    const { functional } = opt

    const exposedPin = deepGet(this._exposedPin, [type, name])
    const exposedMerge = deepGet(this._exposedMerge, [type, name])

    exposedMerge.renamePin(type, name, newName)

    if (functional) {
      this._unplugFromWaitAll(type, name)
    }

    deepDestroy(this._exposedPin, [type, name])
    deepDestroy(this._exposedMerge, [type, name])

    deepSet(this._exposedPin, [type, newName], exposedPin)
    deepSet(this._exposedMerge, [type, newName], exposedMerge)

    const emptySubPins = deepGet(this._exposedEmptySubPin, [type, name])

    deepDelete(this._exposedEmptySubPin, [type, name])

    for (const subPinId in { ...emptySubPins }) {
      const emptySubPin = emptySubPins[subPinId]

      deepSet(this._exposedEmptySubPin, [type, newName, subPinId], emptySubPin)
    }

    const pinSpec = this.getExposedPinSpec(type, newName)

    const { plug = {} } = pinSpec

    for (const subPinId in plug) {
      const subPin = plug[subPinId]

      const { unitId, pinId, kind = type } = subPin

      if (unitId && pinId) {
        deepSet(this._pinToPlug, [subPin.unitId, kind, subPin.pinId], {
          pinId: newName,
          subPinId,
          type: kind,
          kind,
        })
      }
    }
  }

  public onInputRenamed<K extends keyof I>(
    name: K,
    newName: K,
    opt: PinOpt,
    newOpt: PinOpt
  ): void {
    // console.log('Graph', 'onInputRenamed', name, newName, opt, newOpt)

    super.onInputRenamed(name, newName, opt, newOpt)

    this._onPinSetRenamed('input', name, newName, opt, newOpt)
  }

  public onOutputRenamed<K extends keyof O>(
    name: K,
    newName: K,
    opt: PinOpt,
    newOpt: PinOpt
  ) {
    // console.log('Graph', 'onOutputRenamed', name, newName, opt, newOpt)

    super.onOutputRenamed(name, newName, opt, newOpt)

    this._onPinSetRenamed('output', name, newName, opt, newOpt)
  }

  isUnitPinConstant(unitId: string, type: IO, pinId: string): boolean {
    const unit = this.getUnit(unitId)

    const constant = unit.isPinConstant(type, pinId)

    return constant
  }

  isUnitPinRef(unitId: string, type: IO, pinId: string): boolean {
    const unit = this.getUnit(unitId)

    const ref = unit.isPinRef(type, pinId)

    return ref
  }

  getUnitPinData(unitId: string, type: IO, pinId: string): any {
    const unit = this.getUnit(unitId)

    const data = unit.getPinData(type, pinId)

    return data
  }

  removeUnitPinData(
    unitId: string,
    type: IO,
    pinId: string,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    const data = this.getUnitPinData(unitId, type, pinId)

    this._removeUnitPinData(unitId, type, pinId, undefined, fork, bubble)

    emit && this.edit('remove_unit_pin_data', unitId, type, pinId, data, [], id)
  }

  removeMergeData(mergeId: string) {
    this._removeMergeData(mergeId)
  }

  setMergeData(mergeId: string, data: any) {
    this._setMergeData(mergeId, data)
  }

  private _setMergeData(mergeId: string, data: any, propagate: boolean = true) {
    const mergePin = this._ensureMergePin('input', mergeId)

    mergePin.push(data, false, propagate)
  }

  private _removeMergeData(mergeId: string) {
    const mergePin = this._ensureMergePin('input', mergeId)

    mergePin.take()
  }

  private _plugToWaitAll<
    T extends IO,
    K extends T extends 'input' ? keyof I : keyof O,
  >(type: T, name: K): void {
    const oppositeType = opposite(type)

    const pin = this.getExposedPin(type, name)

    const data = pin.peak()

    const oppositePin = new Pin({ data }, this.__system)

    const waitAll = deepGet(this._waitAll, [type])
    const exposedMerge = deepGet(this._exposedMerge, [type, name]) as Merge

    exposedMerge.removePin(type, name, false)

    waitAll.addPin(type, name, pin, {}, false)
    waitAll.setPin(oppositeType, name, oppositePin, {}, false)

    exposedMerge.addPin(type, name, oppositePin, {}, false)
  }

  private _unplugFromWaitAll<
    T extends IO,
    K extends T extends 'input' ? keyof I : keyof O,
  >(type: T, name: K): void {
    const oppositeType = opposite(type)

    const pin = this.getExposedInputPin(name as keyof I)

    const exposedMerge = deepGet(this._exposedMerge, [type, name]) as Merge

    const waitAll = this._waitAll[type]

    exposedMerge.removePin(type, name, false)

    waitAll.removePin(type, name, false)
    waitAll.removePin(oppositeType, name, false)

    exposedMerge.addPin(type, name, pin, {}, false)
  }

  private _getExposedSubPinNodeId(type: IO, pin: GraphSubPinSpec): string {
    const { unitId, pinId, mergeId } = pin

    if (mergeId) {
      return getMergePinNodeId(mergeId, type)
    } else {
      return getPinNodeId(unitId!, type, pinId!)
    }
  }

  private _removeUnitPinData(
    unitId: string,
    type: IO,
    pinId: string,
    propagate: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    const unit = this.getUnit(unitId)

    if (unit.hasInputNamed(pinId) && unit.isPinConstant(type, pinId)) {
      fork && this._fork(undefined, true, bubble)
    }

    unit.removePinData(type, pinId, propagate)
  }

  private _setBranch(
    mergeId: string,
    type: IO,
    pinNodeId: string,
    propagate: boolean
  ) {
    this._memSetBranch(mergeId, type, pinNodeId)
    this._simSetBranch(mergeId, type, pinNodeId, propagate)
  }

  private _memSetBranch(mergeId: string, type: IO, pinNodeId: string) {
    if (type === 'input') {
      this._pipedTo[pinNodeId] = mergeId
    } else {
      this._pipedFrom[pinNodeId] = mergeId
    }
  }

  private _simSetBranch(
    mergeId: string,
    type: IO,
    pinNodeId: string,
    propagate: boolean
  ) {
    const merge = this._merge[mergeId]

    if (type === 'input') {
      const input = this._pin[pinNodeId]

      merge.setOutput(pinNodeId, input, {}, propagate)
    } else {
      const output = this._pin[pinNodeId]

      merge.setInput(pinNodeId, output, {}, propagate)
    }
  }

  private _memRemoveBranch(mergeId: string, type: IO, pinNodeId: string): void {
    if (type === 'input') {
      delete this._pipedTo[pinNodeId]
    } else {
      delete this._pipedFrom[pinNodeId]
    }
  }

  private _simRemoveBranch(
    mergeId: string,
    type: IO,
    pinNodeId: string,
    propagate: boolean
  ): void {
    // console.log('Graph', '_simRemoveBranch', mergeId, type, pinNodeId)

    if (type === 'input') {
      this._merge[mergeId].removeOutput(pinNodeId, propagate)
    } else {
      this._merge[mergeId].removeInput(pinNodeId, propagate)
    }
  }

  private _ensureMergePin(
    type: IO,
    mergeId: string,
    data: any = undefined,
    propagate: boolean = false
  ): Pin {
    const mergePinNodeId = getMergePinNodeId(mergeId, type)

    let mergePin = this._pin[mergePinNodeId]

    if (!mergePin) {
      const oppositeType = opposite(type)

      mergePin = new Pin({ data }, this.__system)

      this._pin[mergePinNodeId] = mergePin

      this._setBranch(mergeId, oppositeType, mergePinNodeId, propagate)
    }

    return mergePin
  }

  private _memRemoveMergeOutput(mergeId: string): void {
    const mergePinNodeId = getMergePinNodeId(mergeId, 'output')

    if (this._pin[mergePinNodeId]) {
      this._memRemoveBranch(mergeId, 'input', mergePinNodeId)

      delete this._pin[mergePinNodeId]
    }
  }

  private _simRemoveMergeOutput(mergeId: string, propagate: boolean): void {
    const mergePinNodeId = getMergePinNodeId(mergeId, 'output')

    if (this._pin[mergePinNodeId]) {
      this._simRemoveBranch(mergeId, 'input', mergePinNodeId, propagate)
    }
  }

  private _plugPinToMerge(
    type: IO,
    pinId: string,
    subPinId: string,
    kind: IO,
    mergeId: string,
    data: any,
    opt: PinOpt,
    propagate: boolean = true
  ): void {
    // console.log('Graph', '_plugPinToMerge', type, pinId, subPinId, mergeId, opt)

    const mergePinCount = getMergePinCount(this.getMergeSpec(mergeId))

    propagate = propagate || mergePinCount === 0

    this._simPlugPinToMerge(
      type,
      pinId,
      subPinId,
      kind,
      mergeId,
      data,
      propagate,
      false
    )
  }

  private _simPlugPinToMerge(
    type: IO,
    pinId: string,
    subPinId: string,
    kind: IO,
    mergeId: string,
    data: any,
    propagate: boolean,
    hold: boolean
  ): Continue {
    // console.log('_simPlugPinToMerge', {
    //   type,
    //   pinId,
    //   subPinId,
    //   data,
    //   propagate,
    // })

    const { specs } = this.__system

    const continuations: Continue[] = []

    const subPin = this._ensureMergePin(kind, mergeId, data, propagate)

    const ref = isMergeRef(specs, this._spec, mergeId)

    subPin.ref(ref)

    this.setPinRef(type, pinId, ref)

    const pin = this.getPin(type, pinId)

    let source: Pin
    let target: Pin

    if (type === kind) {
      if (type === 'input') {
        source = pin
        target = subPin
      } else {
        source = subPin
        target = pin
      }
    } else {
      if (type === 'input') {
        source = subPin
        target = pin
      } else {
        source = pin
        target = subPin
      }

      if (type === 'input') {
        const unlisten = callAll([
          subPin.addListener('data', (data, backpropagation) => {
            if (backpropagation) {
              if (data instanceof $) {
                pin.push(data, true)
              }
            }
          }),
        ])

        deepSet(this._plugUnlisten, [type, pinId, subPinId], unlisten)
      }
    }

    if (source.active()) {
      const data = source.peak()

      if (hold) {
        continuations.push(() => {
          propagate && target.push(data, type === 'input')
        })
      } else {
        propagate && target.push(data, type === 'input')
      }
    }

    return this._simSetExposedSubPin(
      type,
      pinId,
      kind,
      subPinId,
      subPin,
      propagate,
      hold
    )
  }

  private _simUnplugPinFromMerge(
    type: IO,
    pinId: string,
    subPinId: string,
    mergeId: string,
    propagate: boolean
  ): void {
    const ref = this.isPinRef(type, pinId)

    propagate = propagate && !ref

    this._simRemoveExposedSubPin(type, pinId, subPinId, propagate)
  }

  private _simUnplugPinFromUnitPin(
    type: IO,
    pinId: string,
    subPinId: string,
    _unitId: string,
    _pinId: string,
    _type: IO,
    propagate: boolean
  ) {
    this._simRemoveExposedSubPin(type, pinId, subPinId, propagate)
  }

  private _plugPinToUnitPin(
    type: IO,
    pinId: string,
    subPinId: string,
    unitId: string,
    kind: IO,
    pinId_: string,
    opt: PinOpt,
    propagate: boolean = false
  ): void {
    this._memPlugPinToUnitPin(type, pinId, subPinId, unitId, kind, pinId_)
    this._simPlugPinToUnitPin(
      type,
      pinId,
      subPinId,
      unitId,
      kind,
      pinId_,
      propagate
    )
  }

  private _memPlugPinToUnitPin(
    type: IO,
    pinId: string,
    subPinId: string,
    unitId: string,
    kind: IO,
    pinId_: string
  ): void {
    const subPin = this.getUnitPin(unitId, kind, pinId_)

    deepSet(this._pinToPlug, [unitId, kind, pinId_], { pinId, subPinId, type })

    this._memSetExposedSubPin(type, pinId, subPinId, subPin)
  }

  private _memPlugPinToMerge(
    type: IO,
    pinId: string,
    subPinId: string,
    mergeId: string
  ): void {
    //
  }

  private _simPlugPinToUnitPin(
    type: IO,
    pinId: string,
    subPinId: string,
    unitId: string,
    kind: IO,
    pinId_: string,
    propagate: boolean = true,
    hold: boolean = false
  ): Continue {
    const pin = this.getPin(type, pinId)
    const subPin = this.getUnitPin(unitId, kind, pinId_)

    const continuations: Continue[] = []

    let source: Pin
    let target: Pin

    if (type == kind) {
      if (type === 'input') {
        source = pin
        target = subPin
      } else {
        source = subPin
        target = pin
      }
    } else {
      if (type === 'input') {
        source = subPin
        target = pin
      } else {
        source = pin
        target = subPin
      }

      if (this.isUnitPinRef(unitId, kind, pinId)) {
        propagate = true
      }

      if (type === 'input') {
        const unlisten = callAll([
          subPin.addListener('data', (data, backpropagation) => {
            if (backpropagation) {
              if (data instanceof $) {
                pin.push(data, true)
              }
            }
          }),
        ])

        deepSet(this._plugUnlisten, [type, pinId, subPinId], unlisten)
      }
    }

    if (source.active()) {
      const data = source.peak()

      if (hold) {
        continuations.push(() => {
          propagate && target.push(data)
        })
      } else {
        propagate && target.push(data)
      }
    }

    continuations.push(
      this._simSetExposedSubPin(
        type,
        pinId,
        kind,
        subPinId,
        subPin,
        propagate,
        hold
      )
    )

    return callAll(continuations)
  }

  private _setExposedSubPin(
    type: IO,
    pinId: string,
    kind: IO,
    subPinId: string,
    subPin: Pin,
    opt: PinOpt,
    propagate: boolean = true
  ) {
    // console.log('Graph', '_setExposedSubPin', type, name, kind, subPinId, subPin, opt)

    this._simSetExposedSubPin(type, pinId, kind, subPinId, subPin, propagate)
  }

  private _memSetExposedSubPin(
    type: IO,
    pinId: string,
    subPinId: string,
    subPin: Pin
  ) {
    //
  }

  private _simSetExposedSubPin(
    type: IO,
    pinId: string,
    kind: IO,
    subPinId: string,
    subPin: Pin,
    propagate: boolean = true,
    hold: boolean = false
  ): Continue {
    // console.log(
    //   'Graph',
    //   '_simSetExposedSubPin',
    //   type,
    //   name,
    //   kind,
    //   subPinId,
    //   subPin,
    //   propagate
    // )

    const oppositeType = opposite(type)

    const exposedMerge = deepGet(this._exposedMerge, [type, pinId])

    const type_ =
      type === kind ||
      deepGetOrDefault(
        this._exposedEmptySubPin,
        [type, pinId, subPinId],
        undefined
      )
        ? oppositeType
        : type

    return exposedMerge.setPin(type_, subPinId, subPin, {}, propagate, hold)
  }

  private _simRemoveExposedSubPin(
    type: IO,
    pinId: string,
    subPinId: string,
    propagate: boolean
  ) {
    const kind = this._getSubPinKind(type, pinId, subPinId)

    const oppositeType = opposite(type)

    const exposedMerge = deepGet(this._exposedMerge, [type, pinId]) as Merge

    const type_ =
      type === kind ||
      deepGetOrDefault(
        this._exposedEmptySubPin,
        [type, pinId, subPinId],
        undefined
      )
        ? oppositeType
        : type

    exposedMerge.removePin(type_, subPinId, propagate)
  }

  private _takeErr(): void {
    if (this._errUnitIds.length > 0) {
      const errUnitId = this._errUnitIds[0]
      const errUnit = this._unit[errUnitId]
      errUnit.takeErr()
    }
  }

  private _nextErr(): void {
    if (this._errUnitIds.length > 0) {
      const errUnitId = this._errUnitIds[0]
      const errUnit = this.getUnit(errUnitId)
      const err = errUnit.getErr()
      this.err(err)
    } else {
      this.takeErr()
    }
  }

  private _destroy(path: string[]) {
    const {
      api: {
        window: { nextTick },
      },
    } = this.__system
    if (path.length > 0) {
      return
    }

    this._spec = clone(this._spec)

    this._destroying = true

    forEachValueKey(this._unit, (u) => u.destroy())
    forEachValueKey(this._merge, (m) => m.destroy())

    this._waitAll.input.destroy()
    this._waitAll.output.destroy()

    forIOObjKV(this._exposedPin, (type, name, pin) => {
      pin.destroy()
    })
    forIOObjKV(this._exposedMerge, (type, name, merge) => {
      merge.destroy()
    })
    forIOObjKV(this._exposedEmptySubPin, (type, name, pins) => {
      for (const subPinId in pins) {
        const pin = pins[subPinId]

        pin.destroy()
      }
    })

    const { global } = this.__system

    this.__system.unregisterUnit(this.id)

    deepDestroy(global.graph, [this.id, this.__global_id])

    this._destroying = false
  }

  private _resetting: boolean = false

  private _reset(): void {
    this._resetting = true

    forEachValueKey(this._unit, (u) => u.reset())
    forEach(this._children, (c) => c.reset())

    this._resetting = false

    this.emit('call', { method: 'reset', data: [] })
  }

  private _play(): void {
    forEachValueKey(this._merge, (m) => m.play())
    forEachValueKey(this._unit, (u) => u.play())

    forEach(this._children, (c) => c.play())
  }

  private _pause(): void {
    forEachValueKey(this._merge, (m) => m.pause())
    forEachValueKey(this._unit, (u) => u.pause())

    forEach(this._children, (c) => c.pause())
  }

  private _removeErrUnit(unitId: string): void {
    // unit.takeErr()
    const index = this._errUnitIds.indexOf(unitId)
    this._errUnitIds.splice(index, 1)
    if (index === 0) {
      this._nextErr()
    }
  }

  public specHasMerge = (mergeId: string): boolean => {
    return !!this._spec.merges![mergeId]
  }

  private _validateMergeId(mergeId: string) {
    if (!this._spec.merges![mergeId]) {
      throw new MergeNotFoundError()
    }
  }

  private _validateUnitId(unitId: string) {
    if (!this._spec.units![unitId]) {
      throw new UnitNotFoundError()
    }
  }

  public isElement(): boolean {
    return !!this._element
  }

  public setElement(): void {
    const wasNotElement = !this._element

    this._element = true

    if (wasNotElement) {
      this.emit('element', [])
    }
  }

  public setNotElement(): void {
    const wasElement = this._element

    this._element = false

    if (wasElement) {
      this.emit('not_element', [])
    }
  }

  public getSpec(): GraphSpec {
    return this._spec
  }

  public setSpec(spec: GraphSpec) {
    this._spec = spec
  }

  public getBundleSpec(
    { deep, system, state, metadata = true }: SnapshotOpt = { metadata: true }
  ): BundleSpec {
    const { spec, specs } = bundleSpec(this._spec, this.__system.specs, system)

    const spec_ = clone(spec)

    if (deep) {
      forEachObjKV(this._unit, (unitId, unit) => {
        const memory = unit.snapshot({ deep, state })

        deepSet(spec_, ['units', unitId, 'memory'], memory)
      })
    }

    const bundle = { spec: spec_, specs }

    if (!metadata) {
      removeBundleMetadata(bundle)
    }

    return bundle
  }

  public getUnitBundleSpec({
    deep = false,
    system = false,
    state = false,
  }: SnapshotOpt = {}): UnitBundleSpec {
    const { id } = this

    const inputPins = this.getInputs()
    const outputPins = this.getOutputs()

    const mapPins = (pins: Pins) => {
      return mapObjKV(pins, (pinId: string, pin: Pin) => {
        const data = pin.peak()

        let _data = data

        if (_data instanceof $) {
          _data = null
        }

        return {
          constant: pin.constant(),
          ignored: pin.ignored(),
          data: _data === undefined ? undefined : stringify(_data),
        }
      })
    }

    const input = mapPins(inputPins)
    const output = mapPins(outputPins)

    const memory = this.snapshot({ deep, state })

    const unit = { id, input, output, memory }

    const bundle = unitBundleSpec(unit, this.__system.specs, system)

    return bundle
  }

  public snapshotSelf(opt: SnapshotOpt = {}): Dict<any> {
    const { deep, state } = opt

    const snapshot: {
      unit?: Dict<Memory>
      merge?: Dict<Memory>
      exposedMerge?: IOOf<Dict<Memory>>
      waitAll?: Memory
    } = {}

    if (deep || state) {
      snapshot.unit = {}

      for (const unitId in this._unit) {
        const unit = this._unit[unitId]

        const unit_state = unit.snapshot(opt)

        snapshot.unit[unitId] = unit_state
      }
    }

    if (deep) {
      snapshot.merge = {}

      for (const mergeId in this._merge) {
        const merge = this._merge[mergeId]

        const merge_state = merge.snapshot(opt)

        snapshot.merge[mergeId] = merge_state
      }

      snapshot.exposedMerge = {}

      forIOObjKV(this._exposedMerge, (type, pinId) => {
        const merge = deepGet(this._exposedMerge, [type, pinId])

        const mergeState = merge.snapshot()

        deepSet(snapshot.exposedMerge, [type, pinId], mergeState)
      })

      snapshot.waitAll = {}

      snapshot.waitAll = this._waitAll['input'].snapshot(opt)
    }

    return { ...super.snapshotSelf(), ...snapshot }
  }

  public restoreSelf(state: Dict<any>): void {
    const { unit, merge, exposedMerge, waitAll, ...rest } = state

    super.restoreSelf(rest)

    for (const unitId in this._unit) {
      const unit_ = this._unit[unitId]

      const unitState = unit?.[unitId]

      if (unitState) {
        unit_.restore(unitState)
      }
    }

    for (const mergeId in this._merge) {
      const merge_ = this._merge[mergeId]

      const mergeState = merge?.[mergeId]

      if (mergeState) {
        merge_.restore(mergeState)
      }
    }

    forIOObjKV(this._exposedMerge, (type, pinId) => {
      if (this.hasDataPinNamed(type, pinId)) {
        const merge = deepGet(this._exposedMerge, [type, pinId])

        const mergeState = deepGetOrDefault(
          exposedMerge,
          [type, pinId],
          undefined
        )

        if (mergeState) {
          merge.restore(mergeState)
        }
      }
    })

    const waitAllState = waitAll

    if (waitAllState) {
      this._waitAll['input'].restore(waitAllState)
    }
  }

  public getGraphUnitSpec(id: string): GraphUnitSpec {
    return this._spec.units[id]
  }

  public getUnits(): Dict<Unit> {
    return this._unit
  }

  public isExposedOutput(pin: GraphSubPinSpec): boolean {
    const outputs = this._spec.outputs || {}
    const nodeId = this._getExposedSubPinNodeId('output', pin)
    return someObj(outputs, ({ plug }) => {
      return someObj(
        plug,
        (o) => this._getExposedSubPinNodeId('output', o) === nodeId
      )
    })
  }

  public getExposedOutput(pin: GraphSubPinSpec): string {
    const outputs = this._spec.outputs || {}

    const nodeId = this._getExposedSubPinNodeId('output', pin)

    for (const outputId in outputs) {
      const output = outputs[outputId]

      const { plug } = output

      for (const subPinId in plug) {
        const subPin = plug[subPinId]

        if (this._getExposedSubPinNodeId('output', subPin) === nodeId) {
          return outputId
        }
      }
    }
  }

  public exposeInputSets(inputs: GraphPinsSpec): void {
    forEachValueKey(inputs, this.exposeInputSet)
  }

  private _exposeInputSets(inputs: GraphPinsSpec): void {
    forEachValueKey(inputs, this._exposeInputSet)
  }

  private _initInputSets(inputs: GraphPinsSpec): void {
    forEachObjKV(inputs, this._initPinSet.bind(this, 'input'))
  }

  private _initOutputSets(outputs: GraphPinsSpec): void {
    forEachObjKV(outputs, this._initPinSet.bind(this, 'output'))
  }

  public exposeInputSet(input: GraphPinSpec, pinId: string, data?: any): void {
    this.exposePinSet('input', pinId, input, data)
  }

  private _exposeInputSet(
    input: GraphPinSpec,
    pinId: string,
    data?: any
  ): void {
    this._exposePinSet('input', pinId, input, data)
  }

  public exposePinSet(
    type: IO,
    pinId: string,
    pinSpec: GraphPinSpec,
    data: any = undefined,
    emit: boolean = true,
    propagate: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    // console.log('Graph', 'exposePinSet', type, pinId, pinSpec, data)

    this._exposePinSet(type, pinId, pinSpec, data, propagate, fork, bubble, id)

    data = this.getPin(type, pinId).peak()

    emit && this.edit('expose_pin_set', type, pinId, pinSpec, data, [], id)
  }

  setUnitSize(
    unitId: string,
    width: number,
    height: number,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._setUnitSize(unitId, width, height, fork, bubble)

    emit && this.edit('set_unit_size', unitId, width, height, [], id)
  }

  setSubComponentSize(
    unitId: string,
    width: number,
    height: number,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._setSubComponentSize(unitId, width, height, fork, bubble)

    emit && this.edit('set_sub_component_size', unitId, width, height, [], id)
  }

  setComponentSize(
    unitId: string,
    width: number,
    height: number,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._setComponentSize(width, height, fork, bubble)

    emit && this.edit('set_component_size', unitId, width, height, [], id)
  }

  public _exposePinSet(
    type: IO,
    pinId: string,
    pinSpec: GraphPinSpec,
    data?: any,
    propagate: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): Continue {
    // console.log(
    //   'Graph',
    //   '_exposePinSet',
    //   type,
    //   pinId,
    //   pinSpec,
    //   data,
    //   propagate,
    //   fork,
    //   bubble
    // )

    const exposedPin = new Pin({ data, ref: pinSpec.ref }, this.__system)

    const exposeMerge = new Merge(this.__system)

    exposeMerge.play()

    fork && this._fork(undefined, true, bubble)

    this._specExposePinSet(type, pinId, pinSpec)
    this._memExposePinSet(type, pinId, pinSpec, exposedPin, exposeMerge)
    return this._simExposePinSet(
      type,
      pinId,
      pinSpec,
      data,
      exposedPin,
      exposeMerge,
      propagate && data === undefined
    )
  }

  public _initPinSet(
    type: IO,
    pinId: string,
    pinSpec: GraphPinSpec,
    propagate: boolean = true
  ): void {
    // console.log('Graph', '_initPinSet', type, pinId, pinSpec, exposedPin)

    const { ref } = pinSpec

    const exposedPin = new Pin({ ref }, this.__system)

    const exposedMerge = new Merge(this.__system)

    exposedMerge.play()

    this._memExposePinSet(type, pinId, pinSpec, exposedPin, exposedMerge)
    this._simExposePinSet(
      type,
      pinId,
      pinSpec,
      undefined,
      exposedPin,
      exposedMerge,
      propagate
    )
  }

  public _specExposePinSet(
    type: IO,
    pinId: string,
    pinSpec: GraphPinSpec
  ): void {
    // console.log('Graph', '_specExposePinSet', type, pinId, pinSpec)

    exposePinSet({ type, pinId, pinSpec }, this._spec)

    const { plug } = pinSpec

    forEachValueKey(plug, (subPinSpec: GraphSubPinSpec, subPinId: string) => {
      this._specExposePin(type, pinId, subPinId, subPinSpec)
    })
  }

  private _memExposePinSet(
    type: IO,
    pinId: string,
    pinSpec: GraphPinSpec,
    exposedPin: Pin,
    exposedMerge: Merge
  ): void {
    // console.log('Graph', '_memExposePinSet', type, pinId, pinSpec)

    const { plug } = pinSpec

    deepSet(this._exposedPin, [type, pinId], exposedPin)
    deepSet(this._exposedMerge, [type, pinId], exposedMerge)

    forEachValueKey(plug, (subPinSpec: GraphSubPinSpec, subPinId: string) => {
      this._memExposePin(type, pinId, subPinId, subPinSpec)
    })
  }

  private _simExposePinSet(
    type: IO,
    pinId: string,
    pinSpec: GraphPinSpec,
    data: any | undefined,
    exposedPin: Pin,
    exposedMerge: Merge,
    propagate: boolean = true
  ): Continue {
    const { plug, ref, functional } = pinSpec

    const continuations: Continue[] = []

    continuations.push(exposedMerge.setPin(type, pinId, exposedPin))

    continuations.push(this.setPin(type, pinId, exposedPin, { ref }, propagate))

    forEachValueKey(plug, (subPinSpec: GraphSubPinSpec, subPinId: string) => {
      continuations.push(
        this._simExposePin(type, pinId, subPinId, subPinSpec, data, propagate)
      )
    })

    if (functional) {
      this._plugToWaitAll(type, pinId)
    }

    return callAll(continuations)
  }

  public isPinSetFunctional(type: IO, pinId: string): boolean {
    return !!this._spec[`${type}s`][pinId].functional
  }

  public setPinSetFunctional(
    type: IO,
    pinId: string,
    functional: boolean,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    if (type === 'output') {
      throw new Error('cannot set output pin set functional')
    }

    this._setPinSetFunctional(type, pinId, functional, fork, bubble)

    emit && this.edit('set_pin_set_functional', type, pinId, functional, [], id)
  }

  private _setPinSetFunctional(
    type: IO,
    pinId: string,
    functional: boolean,
    fork: boolean,
    bubble: boolean
  ): void {
    // console.log('_setPinSetFunctional', type, name, functional, fork, bubble)

    fork && this._fork(undefined, true, bubble)

    this._specSetPinSetFunctional(type, pinId, functional)
    this._memSetPinSetFunctional(type, pinId, functional)
    this._simSetPinSetFunctional(type, pinId, functional)
  }

  private _specSetPinSetFunctional(
    type: IO,
    pinId: string,
    functional: boolean
  ): void {
    setPinSetFunctional(
      {
        type,
        pinId,
        functional,
      },
      this._spec
    )
  }

  private _memSetPinSetFunctional(
    type: IO,
    pinId: string,
    functional: boolean
  ): void {
    deepSet(this._i_opt, [type, pinId, 'functional'], functional)
  }

  private _simSetPinSetFunctional(
    type: IO,
    pinId: string,
    functional: boolean
  ): void {
    if (functional) {
      this._plugToWaitAll(type, pinId)
    } else {
      this._unplugFromWaitAll(type, pinId)
    }
  }

  public setPinSetDefaultIgnored(
    type: IO,
    pinId: string,
    defaultIgnored: boolean,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._setPinSetDefaultIgnored(type, pinId, defaultIgnored, fork, bubble)

    this.edit(
      'set_pin_set_default_ignored',
      type,
      pinId,
      defaultIgnored,
      [],
      id
    )
  }

  private _setPinSetDefaultIgnored(
    type: IO,
    pinId: string,
    ignored: boolean,
    fork: boolean,
    bubble: boolean
  ): void {
    fork && this._fork(undefined, true, bubble)

    const defaultIgnored = deepGetOrDefault(
      this._spec,
      [`${type}s`, pinId, 'defaultIgnored'],
      undefined
    )

    this._specSetPinSetDefaultIgnored(type, pinId, ignored)
    this._memSetPinSetDefaultIgnored(type, pinId, ignored)
    this._simSetPinSetDefaultIgnored(type, pinId, ignored)

    if (!this._parent) {
      const ignored = deepGetOrDefault(
        this._spec,
        [`${type}s`, pinId, 'defaultIgnored'],
        undefined
      )

      if (!defaultIgnored && ignored) {
        this.setPinIgnored(type, pinId, true)
      } else if (defaultIgnored && !ignored) {
        this.setPinIgnored(type, pinId, false)
      }
    }
  }

  private _specSetPinSetDefaultIgnored(
    type: IO,
    pinId: string,
    defaultIgnored: boolean
  ): void {
    setPinSetDefaultIgnored({ type, pinId, defaultIgnored }, this._spec)
  }

  private _memSetPinSetDefaultIgnored(
    type: IO,
    pinId: string,
    ignored: boolean
  ): void {
    //
  }

  private _simSetPinSetDefaultIgnored(
    type: IO,
    pinId: string,
    ignored: boolean
  ): void {
    //
  }

  public setPinSetId(
    type: IO,
    pinId: string,
    newPinId: string,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    const pinSpec = this.getExposedPinSpec(type, pinId)

    this._setPinSetId(type, pinId, newPinId, fork, bubble)

    this.renamePin(type, pinId, newPinId)

    emit && this.edit('set_pin_set_id', type, pinId, newPinId, pinSpec, [], id)
  }

  public _setPinSetId(
    type: IO,
    pinId: string,
    newPinId: string,
    fork: boolean,
    bubble: boolean
  ): void {
    // console.log('Graph', '_setPinSetId', type, pinId, newPinId)

    fork && this._fork(undefined, true, bubble)

    this._specSetPinSetId(type, pinId, newPinId)
  }

  private _specSetPinSetId(type: IO, pinId: string, newPinId: string): void {
    setPinSetId({ type, pinId, newPinId }, this._spec)
  }

  public exposePin(
    type: IO,
    pinId: string,
    subPinId: string,
    subPinSpec: GraphSubPinSpec,
    pinSpec?: GraphPinSpec,
    emit: boolean = true,
    propagate: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    const resume = this._exposePin(
      type,
      pinId,
      subPinId,
      subPinSpec,
      pinSpec,
      propagate
    )

    emit && this.edit('expose_pin', type, pinId, subPinId, subPinSpec, [], id)

    resume()
  }

  private _exposePin(
    type: IO,
    pinId: string,
    subPinId: string,
    subPinSpec: GraphSubPinSpec,
    pinSpec: GraphPinSpec = {},
    propagate: boolean = true,
    hold: boolean = false
  ): Continue {
    this._specExposePin(type, pinId, subPinId, subPinSpec)
    this._memExposePin(type, pinId, subPinId, subPinSpec)
    return this._simExposePin(
      type,
      pinId,
      subPinId,
      subPinSpec,
      undefined,
      propagate,
      hold
    )
  }

  private _specExposePin(
    type: IO,
    pinId: string,
    subPinId: string,
    subPinSpec: GraphSubPinSpec
  ): void {
    this._specPlugPin(type, pinId, subPinId, subPinSpec)
  }

  private _memExposePin(
    type: IO,
    pinId: string,
    subPinId: string,
    subPinSpec: GraphSubPinSpec
  ): void {
    this._memPlugPin(type, pinId, subPinId, subPinSpec)
  }

  private _simExposePin(
    type: IO,
    pinId: string,
    subPinId: string,
    subPinSpec: GraphSubPinSpec,
    data: any,
    propagate: boolean = true,
    hold: boolean = false
  ): Continue {
    // console.log(
    //   'Graph',
    //   '_simExposePin',
    //   type,
    //   pinId,
    //   subPinId,
    //   subPinSpec,
    //   propagate
    // )

    const { unitId, pinId: _pinId, mergeId } = subPinSpec

    if (mergeId || (unitId && _pinId)) {
      return this._simPlugPin(
        type,
        pinId,
        subPinId,
        subPinSpec,
        data,
        propagate,
        hold
      )
    } else {
      return this._simPlugEmptyPin(type, pinId, subPinId, propagate, hold)
    }
  }

  public coverInputSet(id: string): void {
    this.coverPinSet('input', id)
  }

  public coverInput(subPinId: string, id: string): void {
    this.coverPin('input', id, subPinId)
  }

  public coverPinSet(
    type: IO,
    id: string,
    emit: boolean = true,
    propagate: boolean = false,
    fork: boolean = true,
    bubble: boolean = true,
    id_: string = ''
  ): void {
    const pinSpec = this.getExposedPinSpec(type, id)

    this._coverPinSet(type, id, propagate, fork, bubble)

    emit && this.edit('cover_pin_set', type, id, pinSpec, undefined, [], id_)
  }

  private _coverPinSet(
    type: IO,
    pinId: string,
    propagate: boolean = true,
    fork: boolean,
    bubble: boolean
  ): void {
    // console.log('Graph', '_coverPinSet', type, pinId)

    fork && this._fork(undefined, true, bubble)

    this._simCoverPinSet(type, pinId, propagate)
    this._memCoverPinSet(type, pinId)
    this._specCoverPinSet(type, pinId)
  }

  private _memCoverPinSet(type: IO, pinId: string): void {
    // console.log('Graph', '_memCoverPinSet', type, pinId)

    const pinSpec = this.getExposedPinSpec(type, pinId) ?? {}

    const { plug = {} } = pinSpec

    forEachValueKey(plug, (subPinSpec: GraphSubPinSpec, subPinId: string) => {
      this._memCoverPin(type, pinId, subPinId)
    })

    deepDestroy(this._exposedPin, [type, pinId])

    const exposedMerge = deepGet(this._exposedMerge, [type, pinId])

    deepDestroy(this._exposedMerge, [type, pinId])

    exposedMerge.destroy()
  }

  private _specCoverPinSet(type: IO, pinId: string): void {
    // console.log('Graph', '_specCoverPinSet', type, pinId)

    coverPinSet({ type, pinId }, this._spec)
  }

  private _simCoverPinSet(
    type: IO,
    pinId: string,
    propagate: boolean = false
  ): void {
    const pinSpec = this.getExposedPinSpec(type, pinId) ?? {}

    const { plug = {} } = pinSpec

    forEachValueKey(plug, (subPinSpec: GraphSubPinSpec, subPinId: string) => {
      this._simCoverPin(type, pinId, subPinId, propagate)
    })

    this.removePin(type, pinId, propagate)
  }

  private _specSetPinRef(type: IO, pinId: string, ref: boolean) {
    deepSet(this._spec, [`${type}s`, pinId, 'ref'], ref)
  }

  private _memPlugPin(
    type: IO,
    pinId: string,
    subPinId: string,
    subPinSpec: GraphSubPinSpec
  ): boolean {
    const { mergeId, unitId: _unitId, pinId: _pinId, kind = type } = subPinSpec

    let ref = undefined

    if (_unitId && _pinId) {
      if (this.isUnitRefPin(_unitId, kind, _pinId) || _pinId === SELF) {
        ref = true
      }

      this._memPlugPinToUnitPin(type, pinId, subPinId, _unitId, kind, _pinId)
    } else if (mergeId) {
      const merge = this.getMergeSpec(mergeId)

      forEachPinOnMerge(merge, (unitId, type, pinId) => {
        const unit = this.getUnit(unitId)

        if (unit.hasRefPinNamed(type, pinId)) {
          ref = true
        }
      })

      if (this._mergeToSelfUnit[mergeId]) {
        ref = true
      }

      this._memPlugPinToMerge(type, pinId, subPinId, mergeId)
    } else {
      this._memPlugEmptyPin(type, pinId, subPinId)
    }

    return ref
  }

  private _specPlugPin(
    type: IO,
    pinId: string,
    subPinId: string,
    subPinSpec: GraphSubPinSpec
  ): void {
    // console.log('Graph', '_specPlugPin', type, pinId, subPinId, subPinSpec)

    const {
      mergeId: _mergeId,
      unitId: _unitId,
      pinId: _pinId,
      kind = type,
    } = subPinSpec

    let ref = undefined

    if (_unitId && _pinId) {
      if (this.isUnitRefPin(_unitId, kind, _pinId) || _pinId === SELF) {
        ref = true
      }
    } else if (_mergeId) {
      const merge = this.getMergeSpec(_mergeId)

      forEachPinOnMerge(merge, (unitId, type, pinId) => {
        const unit = this.getUnit(unitId)

        if (unit.isPinRef(type, pinId)) {
          ref = true
        }
      })

      if (this._mergeToSelfUnit[_mergeId]) {
        ref = true
      }
    }

    if (ref !== undefined) {
      this._specSetPinRef(type, pinId, ref)
    }

    plugPin({ type, pinId, subPinId, subPinSpec }, this._spec)
  }

  public plugPin(
    type: IO,
    pinId: string,
    subPinId: string,
    subPinSpec: GraphSubPinSpec,
    data: any,
    emit: boolean = true,
    propagate: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    // console.log(
    //   'Graph',
    //   'plugPin',
    //   type,
    //   pinId,
    //   subPinId,
    //   subPinSpec,
    //   data,
    //   emit,
    //   propagate,
    //   fork
    // )

    this._plugPin(
      type,
      pinId,
      subPinId,
      subPinSpec,
      data,
      propagate,
      fork,
      bubble
    )

    emit && this.edit('plug_pin', type, pinId, subPinId, subPinSpec, [], id)
  }

  private _memRemoveEmptyPin(type: IO, pinId: string, subPinId: string) {
    delete this._exposedEmptySubPin[type][pinId][subPinId]

    if (this._exposedEmptySubPin[type]?.[pinId]) {
      if (keyCount(this._exposedEmptySubPin[type][pinId]) === 0) {
        delete this._exposedEmptySubPin[type][pinId]
      }
    }
  }

  private _simUnplugPinFromEmpty(type: IO, pinId: string, subPinId: string) {
    this._simRemoveExposedSubPin(type, pinId, subPinId, false)
  }

  private _getSubPinSpecKind(type: IO, subPinSpec: GraphSubPinSpec): IO {
    const { mergeId } = subPinSpec

    let { kind = type } = subPinSpec

    if (mergeId) {
      const oppositeType = opposite(type)

      if (this.getMergePinCount(mergeId) > 0) {
        if (this.getMergePinCountOfType(mergeId, type) === 0) {
          kind = oppositeType
        }
      }
    }

    return kind
  }

  private _getSubPinKind(type: IO, pinId: string, subPinId: string): IO {
    const subPinSpec = this.getSubPinSpec(type, pinId, subPinId)

    return this._getSubPinSpecKind(type, subPinSpec)
  }

  private _plugPin(
    type: IO,
    pinId: string,
    subPinId: string,
    subPinSpec: GraphSubPinSpec,
    data: any,
    propagate: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    // console.log(
    //   'Graph',
    //   '_plugPin',
    //   type,
    //   pinId,
    //   subPinId,
    //   subPinSpec,
    //   data,
    //   propagate,
    //   fork,
    //   bubble
    // )

    const { mergeId, unitId, pinId: _pinId } = subPinSpec

    const kind = this._getSubPinSpecKind(type, subPinSpec)

    fork && this._fork(undefined, true, bubble)

    if (
      deepGetOrDefault(
        this._exposedEmptySubPin,
        [type, pinId, subPinId],
        undefined
      )
    ) {
      this._simUnplugPinFromEmpty(type, pinId, subPinId)
      this._memRemoveEmptyPin(type, pinId, subPinId)
    }

    this._specPlugPin(type, pinId, subPinId, subPinSpec)

    const ref = this._memPlugPin(type, pinId, subPinId, subPinSpec)

    const opt = { ref: !!ref }

    if (mergeId) {
      this._plugPinToMerge(
        type,
        pinId,
        subPinId,
        kind,
        mergeId,
        data,
        opt,
        propagate || ref
      )
    } else if (unitId && _pinId) {
      this._plugPinToUnitPin(
        type,
        pinId,
        subPinId,
        unitId,
        kind,
        _pinId,
        opt,
        propagate || ref
      )
    } else {
      //
    }

    if (ref !== undefined) {
      this.setPinRef(type, pinId, ref)
    }
  }

  public isRefMerge(mergeId: string): boolean {
    const mergeSpec = this.getMergeSpec(mergeId)

    let isRef = false

    if (getMergePinCount(mergeSpec) > 0) {
      const sampleMergeUnitId = getObjSingleKey(mergeSpec)
      const sampeMergeUnit = mergeSpec[sampleMergeUnitId]
      const sampleMergeUnitType = getObjSingleKey(sampeMergeUnit) as IO
      const sampleMergeUnitPinId = getObjSingleKey(
        sampeMergeUnit[sampleMergeUnitType]
      )

      const unit = this.getUnit(sampleMergeUnitId)

      const ref = unit.isPinRef(sampleMergeUnitType, sampleMergeUnitPinId)

      if (ref) {
        isRef = true
      }
    }

    return isRef
  }

  edit(event: keyof G_EE, ...args: any[]): void {
    super.emit(event, ...args)

    const data = GRAPH_EVENT_TO_EXTRACT[event](...args)

    const type = snakeToCamel(event)

    super.emit('edit', { type, data })

    this._bubble && this._bubble(event, ...args)
  }

  private _simPlugPin(
    type: IO,
    pinId: string,
    subPinId: string,
    subPinSpec: GraphSubPinSpec,
    data: any,
    propagate: boolean = true,
    hold: boolean = false
  ): Continue {
    // console.log('Graph', '_simPlugPin', pinId, subPinId, subPinSpec)

    const { mergeId, unitId, pinId: _pinId, kind = type } = subPinSpec

    if (mergeId) {
      if (this.isRefMerge(mergeId)) {
        propagate = true
      }

      return this._simPlugPinToMerge(
        type,
        pinId,
        subPinId,
        kind,
        mergeId,
        data,
        propagate,
        hold
      )
    } else {
      if (this.isUnitPinRef(unitId, kind, _pinId) === true) {
        propagate = true
      }

      return this._simPlugPinToUnitPin(
        type,
        pinId,
        subPinId,
        unitId!,
        kind,
        _pinId!,
        propagate,
        hold
      )
    }
  }

  public plugInput(
    subPinId: string,
    subPin: GraphSubPinSpec,
    id: string
  ): void {
    this.plugPin('input', id, subPinId, undefined, subPin)
  }

  public unplugInput(
    subPinId: string,
    id: string,
    propagate: boolean = false
  ): void {
    this.unplugPin('input', id, subPinId, propagate)
  }

  public coverPin(
    type: IO,
    pinId: string,
    subPinId: string,
    propagate: boolean = true,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    const subPinSpec = this.getSubPinSpec(type, pinId, subPinId)

    this._coverPin(type, pinId, subPinId, propagate, fork, bubble)

    emit && this.edit('cover_pin', type, pinId, subPinId, subPinSpec, [], id)
  }

  private _coverPin(
    type: IO,
    pinId: string,
    subPinId: string,
    propagate: boolean,
    fork: boolean,
    bubble: boolean
  ): void {
    fork && this._fork(undefined, fork, bubble)

    this._simCoverPin(type, pinId, subPinId, propagate)
    this._memCoverPin(type, pinId, subPinId)
    this._specCoverPin(type, pinId, subPinId)
  }

  private _specCoverPin(type: IO, pinId: string, subPinId: string): void {
    // console.log('Graph', '_specCoverPin', type, pinId, subPinId)

    coverPin({ type, pinId, subPinId }, this._spec)
  }

  private _memCoverPin(type: IO, pinId: string, subPinId: string): void {
    const pinSpec = this._spec[`${type}s`][pinId] as GraphPinSpec
    const subPinSpec = pinSpec['plug'][subPinId] as GraphSubPinSpec

    const { mergeId } = subPinSpec

    if (type === 'output') {
      if (mergeId) {
        this._memRemoveMergeOutput(mergeId)
      }
    }

    this._memUnplugPin(type, pinId, subPinId)
    this._memRemoveEmptyPin(type, pinId, subPinId)
  }

  private _simCoverPin(
    type: IO,
    id: string,
    subPinId: string,
    propagate: boolean = false
  ): void {
    const subPinSpec = this.getSubPinSpec(type, id, subPinId)

    const { mergeId, unitId, pinId } = subPinSpec

    this._simUnplugPin(type, id, subPinId, propagate)

    if (mergeId || (unitId && pinId)) {
      this._simRemoveExposedSubPin(type, id, subPinId, propagate)
    }
  }

  public getSubPinSpec(
    type: IO,
    pinId: string,
    subPinId: string
  ): GraphSubPinSpec {
    return this._spec[`${type}s`]?.[pinId]?.['plug']?.[subPinId]
  }

  public unplugPin(
    type: IO,
    pinId: string,
    subPinId: string,
    emit: boolean = true,
    propagate: boolean = false,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    // console.log('Graph', 'unplugPin', type, pinId, subPinId)

    const subPinSpec = this.getSubPinSpec(type, pinId, subPinId)

    this._unplugPin(type, pinId, subPinId, propagate, fork, bubble)

    emit && this.edit('unplug_pin', type, pinId, subPinId, subPinSpec, [], id)
  }

  private _unplugPin(
    type: IO,
    pinId: string,
    subPinId: string,
    propagate: boolean,
    fork: boolean,
    bubble: boolean
  ): void {
    // console.log('Graph', '_unplugPin', type, pinId, subPinId)

    fork && this._fork(undefined, true, bubble)

    const subPinSpec = this.getSubPinSpec(type, pinId, subPinId)

    this._simUnplugPin(type, pinId, subPinId, propagate)
    this._memUnplugPin(type, pinId, subPinId)
    this._specUnplugPin(type, pinId, subPinId)

    const { mergeId } = subPinSpec

    if (mergeId) {
      const mergePinCount = this.getMergePinCount(mergeId)

      if (mergePinCount === 0) {
        this._removeMerge(mergeId, false)
      }
    }
  }

  private _specUnplugPin(type: IO, pinId: string, subPinId: string): void {
    // console.log('Graph', '_specUnplugPin', type, pinId, subPinId)

    unplugPin({ type, pinId, subPinId }, this._spec)
  }

  private _memUnplugPin(type: IO, pinId_: string, subPinId: string): void {
    const subPinSpec = this.getSubPinSpec(type, pinId_, subPinId)

    const { unitId, pinId, kind = type } = subPinSpec

    if (unitId && pinId) {
      deepDelete(this._pinToPlug, [subPinSpec.unitId, kind, subPinSpec.pinId])
    }

    const output = type === 'output'

    if (output) {
      const { mergeId } = subPinSpec

      if (mergeId) {
        this._memRemoveMergeOutput(mergeId)
      }
    }
  }

  private _ensureEmptySubPin(type: IO, pinId: string, subPinId: string): Pin {
    let emptySubPin = deepGetOrDefault(
      this._exposedEmptySubPin,
      [type, pinId, subPinId],
      null
    )

    if (!emptySubPin) {
      emptySubPin = new Pin({}, this.__system)

      deepSet(this._exposedEmptySubPin, [type, pinId, subPinId], emptySubPin)
    }

    return emptySubPin
  }

  private _memPlugEmptyPin(type: IO, pinId: string, subPinId: string): void {
    const emptySubPin = this._ensureEmptySubPin(type, pinId, subPinId)

    this._memSetExposedSubPin(type, pinId, subPinId, emptySubPin)
  }

  private _simUnplugPin(
    type: IO,
    pinId: string,
    subPinId: string,
    propagate: boolean = true
  ): void {
    // console.log('Graph', '_simUnplugPin', pinId, subPinId)

    this.__simUnplugPin(type, pinId, subPinId, propagate)
    this._simPlugEmptyPin(type, pinId, subPinId, propagate)
  }

  private __simUnplugPin(
    type: IO,
    pinId: string,
    subPinId: string,
    propagate: boolean = true
  ): void {
    const { specs } = this.__system

    const subPinSpec = this.getSubPinSpec(type, pinId, subPinId)

    const {
      mergeId: _mergeId,
      unitId: _unitId,
      pinId: _pinId,
      kind = type,
    } = subPinSpec

    const input = type === 'input'
    const output = type === 'output'

    const pin = this.getPin(type, pinId)

    const active = pin.active()

    if (_mergeId) {
      const merge = this.getMerge(_mergeId)

      const ref = isMergeRef(specs, this._spec, _mergeId)

      if (output && !ref) {
        this._simRemoveMergeOutput(_mergeId, propagate)
      }

      this._simUnplugPinFromMerge(type, pinId, subPinId, _mergeId, propagate)

      if (
        propagate &&
        !(output && ref) &&
        merge.getCurrent() === `${_mergeId}/input`
      ) {
        const merge = this.getMergeSpec(_mergeId)

        forEachInputOnMerge(merge, (unitId, pinId) => {
          this._removeUnitPinData(unitId, 'input', pinId)
        })
      }

      if (propagate) {
        if (input && active) {
          const outputPlugs = findMergePlugOfType(
            this._spec,
            'output',
            _mergeId
          )

          for (const outputPlug of outputPlugs) {
            const { pinId } = outputPlug

            this.removePinData('output', pinId)
          }
        }
      }

      if (ref && propagate) {
        this.removePinData('output', pinId)
      }
    } else if (_unitId && _pinId) {
      const unit = this.getUnit(_unitId)

      const refPin = unit.isPinRef(kind, _pinId)

      const inputPin = kind === 'input'
      const outputPin = kind === 'output'

      this._simUnplugPinFromUnitPin(
        type,
        pinId,
        subPinId,
        _unitId,
        _pinId,
        kind,
        propagate
      )

      if (outputPin) {
        if (refPin) {
          pin.take()
        }
      } else {
        if (propagate || (refPin && inputPin)) {
          unit.takePin(kind, _pinId)
        }
      }
    }

    const unlisten = deepGetOrDefault(
      this._plugUnlisten,
      [type, pinId, subPinId],
      undefined
    )

    if (unlisten) {
      unlisten()

      deepDestroy(this._plugUnlisten, [type, pinId, subPinId])
    }
  }

  public isPinRef(type: IO, pinId: any): boolean {
    const { specs } = this.__system

    const ref = isPinRef(specs, this._spec, type, pinId)

    return ref
  }

  private _simPlugEmptyPin(
    type: IO,
    pinId: string,
    subPinId: string,
    propagate: boolean = true,
    hold: boolean = false
  ): Continue {
    // console.log('Graph', '_simPlugEmptyPin', type, pinId, subPinId)

    const emptySubPin = this._ensureEmptySubPin(type, pinId, subPinId)

    return this._simSetExposedSubPin(
      type,
      pinId,
      type,
      subPinId,
      emptySubPin,
      propagate,
      hold
    )
  }

  public isExposedInput(pin: GraphSubPinSpec): boolean {
    const { inputs = { plug: {} } } = this._spec

    const pinNodeId = this._getExposedSubPinNodeId('input', pin)

    return someObj(inputs, ({ plug }) => {
      return someObj(plug, (i) => {
        const exposedSubPinNodeId = this._getExposedSubPinNodeId('input', i)

        return exposedSubPinNodeId === pinNodeId
      })
    })
  }

  public getExposedPin<
    T extends IO,
    K extends T extends 'input' ? keyof I : keyof O,
  >(type: T, id: K): Pin {
    if (type === 'input') {
      return this.getExposedInputPin(id as keyof I)
    } else {
      return this.getExposedOutputPin(id as keyof O)
    }
  }

  public getExposedInputPin<K extends keyof I>(id: K): Pin<I[K]> {
    return deepGet(this._exposedPin, ['input', id])
  }

  public getExposedOutputPin<K extends keyof O>(id: K): Pin<O[K]> {
    return deepGet(this._exposedPin, ['output', id])
  }

  public getExposedPinSpecs(): IOOf<GraphPinsSpec> {
    return {
      input: this.getExposedInputSpecs(),
      output: this.getExposedOutputSpecs(),
    }
  }

  public getExposedPinSpec<
    T extends IO,
    K extends T extends 'input' ? keyof I : keyof O,
  >(type: T, pinId: K): GraphPinSpec {
    if (type === 'input') {
      return this.getExposedInputSpec(pinId as keyof I)
    } else {
      return this.getExposedOutputSpec(pinId as keyof O)
    }
  }

  public isExposedInputPinId(pinId: string): boolean {
    const inputs = this._spec.inputs || {}
    return !!inputs[pinId]
  }

  public isExposedOutputPinId(pinId: string): boolean {
    const outputs = this._spec.outputs || {}
    return !!outputs[pinId]
  }

  public getExposedInputSpec<K extends keyof I>(pinId: K): GraphPinSpec {
    const inputs = this._spec.inputs || {}

    return inputs[pinId as string]
  }

  public getPlugSpec(type: IO, pinId: string, subPinId: string): GraphPinSpec {
    return this._spec[`${type}s`][pinId]['plug'][subPinId]
  }

  public getExposedInputSpecs(): GraphPinsSpec {
    const inputs = this._spec.inputs || {}

    return inputs
  }

  public getExposedOutputSpec<K extends keyof O>(pinId: K): GraphPinSpec {
    const outputs = this._spec.outputs || {}

    return outputs[pinId as string]
  }

  public getExposedOutputSpecs(): GraphPinsSpec {
    const outputs = this._spec.outputs || {}

    return outputs
  }

  public hasUnit(unitId: string): boolean {
    return !!this._unit[unitId]
  }

  public hasMerge(mergeId: string): boolean {
    return hasMerge(this._spec, mergeId)
  }

  public hasMergePin(
    mergeId: string,
    unitId: string,
    type: IO,
    pin_id: string
  ): boolean {
    return hasMergePin(this._spec, mergeId, unitId, type, pin_id)
  }

  public hasPlug(type: IO, pinId: string, subPinId: string): boolean {
    const pin = this.getSubPinSpec(type, pinId, subPinId)

    return !!pin
  }

  public getUnit(unitId: string): Unit<any, any> {
    if (!this._unit[unitId]) {
      throw new Error('cannot find unit')
    }

    return this._unit[unitId]
  }

  public getSubComponent(unitId: string): Component_<any> {
    const unit = this.getUnit(unitId) as Component_

    return unit
  }

  public getGraph(unitId: string): Graph {
    const graph = this.getUnit(unitId) as Graph

    return graph
  }

  public getUnitOuterSpec(unitId: string): GraphUnitOuterSpec {
    const outerSpec: GraphUnitOuterSpec = {
      merges: {
        input: {},
        output: {},
      },
      exposed: {
        input: {},
        output: {},
      },
    }

    const unitToMerge = this._unitToMerge[unitId] || new Set()
    const unitToMergeCount = this._unitToMergeCount[unitId] || 0

    for (const mergeId of unitToMerge) {
      const unitMergeCount = unitToMergeCount[mergeId]

      this._forEachUnitPinOnMerge(unitId, mergeId, (type, pinId) => {
        const mergePinCount = this.getMergePinCount(mergeId)

        if (mergePinCount - unitMergeCount < 2) {
          const merge = this.getMergeSpec(mergeId)

          const otherUnitId = getObjSingleKey(omit(merge, unitId))

          const otherUnitMerge = merge[otherUnitId]

          let otherUnitPinType
          let otherUnitPinId

          if (otherUnitMerge.input) {
            otherUnitPinType = 'input'
            otherUnitPinId = getObjSingleKey(otherUnitMerge.input)
          } else {
            otherUnitPinType = 'output'
            otherUnitPinId = getObjSingleKey(otherUnitMerge.output)
          }

          deepSet(outerSpec.merges, [type, pinId], {
            mergeId,
            otherPin: {
              unitId: otherUnitId,
              type: otherUnitPinType,
              pinId: otherUnitPinId,
            },
          })
        } else {
          deepSet(outerSpec.merges, [type, pinId], { mergeId, otherPin: null })
        }
      })
    }

    return outerSpec
  }

  public getUnitByPath(path: string[]): Unit<any, any> {
    let unit: Unit<any, any> = this

    for (const id of path) {
      unit = (unit as Graph).getUnit(id)
    }

    return unit
  }

  public getGraphChildren(): Dict<any> {
    const children = {}
    for (const unitId in this._unit) {
      const unit = this.getUnit(unitId)
      if (unit.isElement()) {
        // @ts-ignore
        const unitChildren = unit.refChildren()
        if (unitChildren !== undefined) {
          children[unitId] = unitChildren
        }
      }
    }
    return children
  }

  public getUnitPin(unitId: string, type: IO, pinId: string): Pin {
    return this.getUnit(unitId).getPin(type, pinId)
  }

  getUnitData(
    unitId: string,
    type: IO,
    pinId: string
  ): { input: Dict<any>; output: Dict<any> } {
    return this.getUnit(unitId).getPinsData()
  }

  getMergeData(mergeId: string): any {
    const merge = this.getMerge(mergeId)

    const data = merge.getData()

    return data
  }

  public getUnitInput(unitId: string, pinId: string): Pin {
    return this.getUnit(unitId).getInput(pinId)
  }

  public getUnitOutput(unitId: string, pinId: string): Pin {
    return this.getUnit(unitId).getOutput(pinId)
  }

  public setUnitErr(unitId: string, err: string): void {
    const unit = this.getUnit(unitId)
    unit.err(err)
  }

  public takeUnitErr(unitId: string): string | null {
    const err = this._takeUnitErr(unitId)

    return err
  }

  private _takeUnitErr(unitId: string): string | null {
    const unit = this.getUnit(unitId)

    const err = unit.takeErr()

    return err
  }

  public getGraphPinData(): object {
    const state = {}

    forEachValueKey(this._unit, (unit: Unit, unitId: string) => {
      const unitPinData = unit.getPinsData()

      state[unitId] = unitPinData
    })

    return state
  }

  public getGraphMergeInputData(): Dict<any> {
    const state: Dict<any> = {}

    forEachValueKey(this._merge, (merge: Merge<any>, mergeId) => {
      const mergeInputPinId = getMergePinNodeId(mergeId, 'input')

      const mergeInputPin = this._pin[mergeInputPinId]

      if (mergeInputPin) {
        if (this.getMergePinCount(mergeId) === 0) {
          return
        }

        const mergeInputData = mergeInputPin.peak()

        state[mergeId] = mergeInputData
      }
    })

    return state
  }

  public getGraphErr(): Dict<string | null> {
    const unit_err: Dict<string | null> = {}
    forEachValueKey(this._unit, (unit: Unit, unit_id: string) => {
      const err = unit.getErr()
      unit_err[unit_id] = err
    })
    return unit_err
  }

  public getUnitInputData(unitId: string): Dict<any> {
    const unit = this.getUnit(unitId)
    const data = unit.getInputData()
    return data
  }

  public getMerges(): Dict<Merge> {
    return this._merge
  }

  public refPins(): IOOf<Dict<Pin>> {
    return {
      input: this._input,
      output: this._output,
    }
  }

  public getPlugs(): IOOf<Dict<Dict<Pin>>> {
    const plugs = {
      input: {},
      output: {},
    }

    this._forEachSpecPinPlug((type, pinId, subPinId, subPinSpec) => {
      const plug = this.getPlug(type, pinId, subPinId)

      deepSet(plugs, [type, pinId, subPinId], plug)
    })

    return plugs
  }

  public getPlugSpecs(): IOOf<Dict<Dict<GraphSubPinSpec>>> {
    return getPlugSpecs(this._spec)
  }

  public getPlug(type: IO, pinId: string, subPinId: string): Pin {
    const oppositeType = opposite(type)

    const exposedMerge = deepGet(this._exposedMerge, [type, pinId])

    const type_ = deepGetOrDefault(
      this._exposedEmptySubPin,
      [type, pinId, subPinId],
      undefined
    )
      ? oppositeType
      : type

    const plug = exposedMerge.getPin(type_, subPinId)

    return plug
  }

  public getMerge(mergeId: string): Merge {
    return this._merge[mergeId]
  }

  public refExposedMerges(): IOOf<Dict<Merge>> {
    return this._exposedMerge
  }

  public getUnitCount(): number {
    return keys(this._unit).length
  }

  public getMergeCount(): number {
    return keys(this._merge).length
  }

  public findMergeExposedSubPin(
    type: IO,
    mergeId: string
  ): GraphPlugOuterSpec | null {
    let outerPlug: GraphPlugOuterSpec = null

    this._forEachSpecPinOfType(type, (pinId, subPinId, subPinSpec) => {
      if (subPinSpec.mergeId === mergeId) {
        const pinSpec = this.getExposedPinSpec(type, pinId)

        outerPlug = { pinId, subPinId, type, pinSpec, subPinSpec }
      }
    })

    return outerPlug
  }

  public getUnitsSpec(): GraphUnitsSpec {
    const { units } = this._spec
    return units
  }

  public getMergesSpec(): GraphMergesSpec {
    const { merges = {} } = this._spec
    return merges
  }

  public getMergeSpec(mergeId: string): GraphMergeSpec {
    const { merges = {} } = this._spec
    const merge = merges[mergeId]
    return merge
  }

  public getMergeUnitCount(mergeId: string): number {
    const merge = this.getMergeSpec(mergeId)
    return keys(merge).length
  }

  public getMergePinCount(mergeId: string): number {
    const { input = 0, output = 0 } = this._mergePinCount[mergeId] ?? {
      input: 0,
      output: 0,
    }

    return input + output
  }

  public getMergePinCountOfType(mergeId: string, type: IO): number {
    const { [type]: count = 0 } = this._mergePinCount[mergeId]

    return count
  }
  public getPinPlugCount(type: IO, pinId: string): number {
    const pinSpec = this.getExposedPinSpec(type, pinId) ?? {}

    const count = _keyCount(pinSpec.plug || {})

    return count
  }

  public addUnit(
    unitId: string,
    unit: Unit,
    bundle?: UnitBundleSpec,
    parentId?: string | null,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    if (!unitId) {
      throw new Error('invalid unit id')
    }

    this._addUnit(unitId, unit, bundle, parentId, emit, fork, bubble)

    bundle = bundle ?? unit.getUnitBundleSpec({})

    emit && this.edit('add_unit', unitId, bundle, unit, [], id)
  }

  public setFork(
    fork: boolean,
    fork_: boolean = true,
    bubble: boolean = true,
    id_: string = ''
  ) {
    this._noFork = !fork

    this.emit('set_fork', fork, [], id_)
  }

  public fork(
    specId?: string,
    emit: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    this._fork(specId, emit, bubble, id)
  }

  private _fork(
    specId?: string,
    emit: boolean = true,
    bubble: boolean = true,
    id_: string = ''
  ) {
    if (this.__system.shouldFork(this.id)) {
      const prevSpecId = this.id

      const [id, spec] = this.__system.forkSpec(this._spec, specId)

      this.__system.unregisterUnit(this.id)

      this.id = id
      this._spec = spec

      this.__system.registerUnit(id)

      emit && this.edit('fork', prevSpecId, clone(spec), bubble, [], id_)
    }
  }

  private _initUnit(
    unitId: string,
    unit: GraphUnitSpec,
    push: boolean = true
  ): void {
    const bundle = unitBundleSpec(unit, this.__system.specs, false)

    const _unit = unitFromBundleSpec(
      this.__system,
      bundle,
      this.__system.specs,
      push,
      this._branch
    )

    this._memAddUnit(unitId, _unit, bundle)
    this._simAddUnit(unitId, { unit }, _unit, null, false, true)
  }

  private _initUnits(units: GraphUnitsSpec, push: boolean): void {
    forEachValueKey(units, (unit: GraphUnitSpec, unitId: string) => {
      this._initUnit(unitId, unit, push)
    })
  }

  private _addUnit(
    unitId: string,
    unit: Unit,
    bundle: UnitBundleSpec = null,
    parentId: string | null,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    // console.log('_addUnit', unitId, unit, bundle)

    fork && this._fork(undefined, true, bubble)

    if (this._unit[unitId]) {
      throw new Error('duplicated unit id ' + unitId)
    }

    bundle = bundle ?? unit.getUnitBundleSpec({})

    this.__system.injectSpecs(bundle.specs)

    this.emit('before_add_unit', unitId, unit, [])

    this._specAddUnit(unitId, unit, bundle, parentId)
    this._memAddUnit(unitId, unit, bundle)
    this._simAddUnit(unitId, bundle, unit, parentId, emit)

    const isComponent = this._isUnitComponent(unitId)

    if (!this.isElement()) {
      if (isComponent) {
        if (isComponentSpec(this._spec)) {
          this.setElement()
        }
      }
    }

    return unit
  }

  private injectSubComponent(
    subComponentId: string,
    unitSpec: GraphUnitSpec,
    unit: Component_,
    emit: boolean = true
  ): void {
    this._specInjectSubComponent(subComponentId)
    this._simInjectSubComponent(subComponentId, unitSpec, unit)

    const bundle = unit.getUnitBundleSpec({})

    this.emit('set_sub_component', { subComponentId, bundle }, [])
  }

  private _simInjectSubComponent(
    unitId: string,
    unitSpec: GraphUnitSpec,
    unit: Component_
  ): void {
    const { classes } = this.__system

    const { children = [] } = unitSpec

    for (const child of children) {
      const { id } = child

      const ChildBundle = bundleFromId(id, this.__system.specs, classes)

      unit.appendChild(ChildBundle)
    }
  }

  private _injectSubComponent(
    unitId: string,
    unitSpec: GraphUnitSpec,
    unit: C
  ): void {
    const { classes } = this.__system

    const { children = [] } = unitSpec

    for (const child of children) {
      const { id } = child

      const ChildBundle = bundleFromId(id, this.__system.specs, classes)

      unit.appendChild(ChildBundle)
    }

    this._specInjectSubComponent(unitId)
  }

  private _specInjectSubComponent(unitId: string): void {
    // console.log('Graph', '_specInjectSubComponent', unitId)

    deepSet(this._spec, ['component', 'subComponents', unitId], {
      children: [],
    })
  }

  private _specAppendRoot(unitId: string): void {
    // console.log('Graph', '_specAppendRoot', unitId)

    this._spec.component.children = this._spec.component.children || []
    this._spec.component.children.push(unitId)
  }

  private _specRemoveSubComponent(
    unitId: string,
    parentId: string | null
  ): void {
    // console.log('Graph', '_specRemoveSubComponent', unitId)

    const { subComponents } = this._spec.component

    const subComponent = subComponents[unitId]

    const { children = [] } = subComponent

    for (const childId of children) {
      if (parentId) {
        this._spec.component.subComponents[parentId].children.push(childId)
      } else {
        this._spec.component.children.push(childId)
      }
    }

    if (this._spec.component.slots) {
      this._spec.component.slots = this._spec.component?.slots?.filter(
        ([subComponentId, slotName]) => {
          return subComponentId !== unitId
        }
      )
    }

    delete subComponents[unitId]
  }

  private _getSubComponentParentId(unitId: string): string | null {
    return getSubComponentParentId(this._spec, unitId)
  }

  private _getSubComponentParentIndex(unitId: string): number {
    return getSubComponentParentIndex(this._spec, unitId)
  }

  private _getSubComponentSlotName(unitId: string): string | null {
    const parentId = this._getSubComponentParentId(unitId)

    return deepGetOrDefault(
      this._spec,
      ['component', 'subComponents', parentId, 'childSlot', unitId],
      'default'
    )
  }

  private _getSlotSubComponentId(slotName: string): string | null {
    const slots = this._spec.component?.slots ?? []

    for (const [subComponentId, slotName_] of slots) {
      if (slotName_ === slotName) {
        return subComponentId
      }
    }

    return null
  }

  private _appendSubComponentChild(
    subComponentId: string,
    childId: string,
    slot: string,
    fork: boolean,
    bubble: boolean
  ): void {
    // console.log('Graph', '_appendSubComponentChild', subComponentId, childId, slot)

    fork && this._fork(undefined, true, bubble)

    this._specSubComponentAppendChild(subComponentId, childId, slot)
    this._simSubComponentAppendChild(subComponentId, childId, slot)
  }

  private _insertSubComponentChild(
    subComponentId: string,
    childId: string,
    at: number,
    slot: string,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    // console.log('Graph', '_insertSubComponentChild', subComponentId, childId, at, slot)

    fork && this._fork(undefined, true, bubble)

    this._specSubComponentInsertChild(subComponentId, childId, at, slot)
    this._simSubComponentInsertChild(subComponentId, childId, at, slot, emit)
  }

  private _simRemoveSubComponentFromParent(
    subComponentId: string,
    emit: boolean
  ): void {
    // console.log('Graph', '_simRemoveSubComponentFromParent', subComponentId)

    const currentParentId = this._getSubComponentParentId(subComponentId)

    if (currentParentId) {
      this._simSubComponentRemoveChild(currentParentId, subComponentId, emit)
    } else {
      this._simRemoveRoot(subComponentId, emit)
    }
  }

  private _specRemoveSubComponentChild(parentId: string, childId: string) {
    removeSubComponentChild({ parentId, childId }, this._spec.component)
  }

  private _specRemoveSubComponentFromParent(subComponentId: string): void {
    // console.log('Graph', '_specRemoveSubComponentFromParent', subComponentId)

    const currentParentId = this._getSubComponentParentId(subComponentId)

    if (currentParentId) {
      this._specRemoveSubComponentChild(currentParentId, subComponentId)
    } else {
      this._specRemoveRoot(subComponentId)
    }
  }

  private _simSubComponentRemoveChild(
    parentId: string,
    subComponentId: string,
    emit: boolean
  ) {
    const parentComponent = this.getUnit(parentId) as Component_
    const subComponent = this.getUnit(subComponentId) as Component_

    parentComponent.removeParentChild(subComponent, emit)
  }

  private _specSubComponentAppendChild(
    subComponentId: string,
    childId: string,
    slot: string
  ): void {
    // console.log(
    //   'Graph',
    //   '_specSubComponentAppendChild',
    //   subComponentId,
    //   childId
    // )

    const subComponent = this._spec.component.subComponents[subComponentId]

    const { children = [], childSlot = {} } = subComponent

    children.push(childId)

    childSlot[childId] = slot

    subComponent.children = children
    subComponent.childSlot = childSlot
  }

  private _specSubComponentInsertChild(
    subComponentId: string,
    childId: string,
    at: number,
    slotName: string
  ) {
    insertSubComponentChild(
      { parentId: subComponentId, childId, slotName, at },
      this._spec.component
    )
  }

  private _simSubComponentAppendChild(
    subComponentId: string,
    childId: string,
    slotName: string
  ): void {
    const subComponentUnit = this.getUnit(subComponentId) as Element_ | Graph
    const childUnit = this.getUnit(childId) as Element_ | Graph

    subComponentUnit.registerParentRoot(childUnit, childId, slotName)
  }

  private _simSubComponentInsertChild(
    subComponentId: string,
    childId: string,
    at: number,
    slotName: string,
    emit: boolean
  ) {
    const subComponentUnit = this.getUnit(subComponentId) as Element_ | Graph
    const childUnit = this.getUnit(childId) as Element_ | Graph

    subComponentUnit.registerParentRoot(childUnit, childId, slotName, at, emit)
  }

  private _unitUnlisten: Dict<Unlisten> = {}

  public addUnitSpec(
    unitId: string,
    bundle: UnitBundleSpec,
    parentId?: string | null,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): Unit {
    // console.log('Graph', 'addUnit', bundle, unitId)

    const specs_ = weakMerge(this.__system.specs, bundle.specs ?? {})

    applyUnitDefaultIgnored(bundle.unit, specs_)

    const unit = unitFromBundleSpec(
      this.__system,
      bundle,
      specs_,
      true,
      this._branch
    )

    this.addUnit(unitId, unit, bundle, parentId, emit, fork, bubble, id)

    return unit
  }

  private _addUnitSpec(
    unitId: string,
    bundle: UnitBundleSpec,
    parentId: string | null,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): Unit {
    // console.log('Graph', 'addUnit', bundle, unitId, fork)

    const specs = weakMerge(this.__system.specs, bundle.specs ?? {})

    applyUnitDefaultIgnored(bundle.unit, specs)

    const unit = unitFromBundleSpec(
      this.__system,
      bundle,
      specs,
      true,
      this._branch
    )

    this._addUnit(unitId, unit, bundle, parentId, undefined, fork, bubble)

    return unit
  }

  public _addUnitBundleSpec(unitId: string, bundle: UnitBundleSpec): Unit {
    // console.log('Graph', '_addUnitBundleSpec', unitId, bundle)

    const unit = unitFromBundleSpec(
      this.__system,
      bundle,
      this.__system.specs,
      true,
      this._branch
    )

    this._addUnit(unitId, unit, bundle, null)

    return unit
  }

  private _onUnitErr(unitId: string, err: string): void {
    // console.log('Graph', '_onUnitErr', unitId, err)

    const index = this._errUnitIds.indexOf(unitId)
    if (index > -1) {
      if (index === 0) {
        this.err(err)
      }
    } else {
      this._errUnitIds.push(unitId)
      if (this._errUnitIds.length === 1) {
        this.err(err)
      }
    }
  }

  private _specAddUnit(
    unitId: string,
    unit: Unit,
    bundle: UnitBundleSpec = null,
    parentId: string | null = null
  ): void {
    // console.log('Graph', '_specAddUnit', unitId, bundle?.unit)

    bundle = bundle ?? unit.getUnitBundleSpec({})

    deepSet(this._spec, ['units', unitId], bundle.unit)

    if (unit.isElement()) {
      this._specInjectSubComponent(unitId)

      if (parentId) {
        this._specSubComponentAppendChild(parentId, unitId, 'default')
      } else {
        this._specAppendRoot(unitId)
      }
    }
  }

  private setUnitPin(unitId: string, type: IO, pinId: string) {
    const unit = this.getUnit(unitId)

    const pinNodeId = getPinNodeId(unitId, type, pinId)
    const pin = unit.getPin(type, pinId)

    this._pin[pinNodeId] = pin
  }

  private setUnitInput(unitId: string, pinId: string) {
    this.setUnitPin(unitId, 'input', pinId)
  }

  private setUnitOutput(unitId: string, pinId: string) {
    this.setUnitPin(unitId, 'output', pinId)
  }

  private _bubble: (event: keyof G_EE, ...data: any[]) => void = null

  private _unitBubble(unitId: string, event: keyof G_EE, ...data: any[]) {
    const data_ = data
      .slice(0, -2)
      .concat([
        [unitId, ...(data[data.length - 2] ?? [])],
        data[data.length - 1],
      ])

    this.edit(event, ...data_)
  }

  public setParent(
    parent: Unit | null,
    bubble: (event: keyof G_EE, ...data: any[]) => void
  ) {
    super.setParent(parent)

    this._bubble = bubble
  }

  public removeParent() {
    super.removeParent()

    this._bubble = null
  }

  private _memAddUnit(
    unitId: string,
    unit: Unit,
    bundle: UnitBundleSpec = null
  ): void {
    // console.log('Graph', '_memAddUnit', unitId, unit)

    bundle = bundle ?? unit.getUnitBundleSpec({})

    const { unit: unitSpec } = bundle

    const all_unlisten: Unlisten[] = []

    unit.setParent(this as any, this._unitBubble.bind(this, unitId))

    this._unit[unitId] = unit

    const remove_unit_pin = (type: IO, pinId: string) => {
      const pinNodeId = getPinNodeId(unitId, type, pinId)

      const pipedToMerge = this._pipedTo[pinNodeId]
      const pipedFromMerge = this._pipedFrom[pinNodeId]

      const pinPlug = findUnitPinPlug(this._spec, unitId, type, pinId)

      if (pipedToMerge) {
        this._removePinOrMerge(pipedToMerge, unitId, type, pinId, false, false)
      }

      if (pipedFromMerge) {
        this._removePinOrMerge(
          pipedFromMerge,
          unitId,
          type,
          pinId,
          false,
          false
        )
      }

      if (pinPlug) {
        this._unplugPin(
          type,
          pinPlug.pinId,
          pinPlug.subPinId,
          false,
          false,
          false
        )
      }

      delete this._pipedTo[pinNodeId]
      delete this._pipedFrom[pinNodeId]

      delete this._pin[pinNodeId]

      deepDelete(this._spec, ['units', unitId, type, pinId])
      deepDelete(this._spec, ['units', unitId, 'memory', type, pinId])
    }

    const remove_unit_input = (pinId: string): void => {
      remove_unit_pin('input', pinId)
    }

    const remove_unit_output = (pinId: string): void => {
      remove_unit_pin('output', pinId)
    }

    const rename_unit_pin = (type: IO, name: string, newName: string) => {
      // console.log('rename_unit_pin', type, name, newName)

      const pinNodeId = getPinNodeId(unitId, type, name)
      const nextPinNodeId = getPinNodeId(unitId, type, newName)

      const mergeId = deepGetOrDefault(
        this._pinToMerge,
        [unitId, type, name],
        null
      )

      if (mergeId) {
        const merge = this.getMerge(mergeId)

        const oppositeType = opposite(type)

        merge.renamePin(oppositeType, pinNodeId, nextPinNodeId)

        deepSet(this._pinToMerge, [unitId, type, newName], mergeId)

        delete this._pinToMerge[unitId][type][name]

        if (this._pipedTo[pinNodeId]) {
          this._pipedTo[nextPinNodeId] = this._pipedTo[pinNodeId]

          delete this._pipedTo[pinNodeId]
        }
        if (this._pipedFrom[pinNodeId]) {
          this._pipedFrom[nextPinNodeId] = this._pipedFrom[pinNodeId]

          delete this._pipedFrom[pinNodeId]
        }
      }

      renameUnitPin(
        { unitId, type, pinId: name, newPinId: newName },
        this._spec
      )

      this._pin[nextPinNodeId] = this._pin[pinNodeId]

      delete this._pin[pinNodeId]

      const pin_data_unlisten = deepGetOrDefault(
        unit_pin_listener,
        [unitId, type, name],
        undefined
      )

      if (pin_data_unlisten) {
        pin_data_unlisten()

        deepDelete(unit_pin_listener, [unitId, type, name])
      }

      if (type === 'input') {
        setup_unit_pin('input', newName)
      }
    }

    const inputs = unit.getInputNames()
    const outputs = unit.getOutputNames()

    const boundSetUnitInput = this.setUnitInput.bind(this, unitId)
    const boundSetUnitOutput = this.setUnitOutput.bind(this, unitId)

    forEach(inputs, boundSetUnitInput)
    forEach(outputs, boundSetUnitOutput)

    let unit_pin_listener: Dict<IOOf<Dict<Function>>> = {}

    const setup_unit_pin = (type: IO, pinId: string) => {
      const pin = this.getUnitPin(unitId, type, pinId)

      const set = (data: any) => {
        if (this._resetting) {
          return
        }

        if (this._paused) {
          return
        }

        if (!this._noFork) {
          this._fork()
        }

        this._specSetUnitPinData(unitId, type, pinId, data)

        this.edit('set_unit_pin_data', unitId, type, pinId, data, [], '')
      }

      const edit = (data: Graph) => {
        const { specs, classes } = this.__system

        if (data === this) {
          return
        }

        const $data = Async(data, UCGJEE, this.__system.async)

        $data.$getBundle({}, (bundle: BundleSpec) => {
          const Class = fromBundle(
            bundle,
            weakMerge(specs, bundle.specs ?? {}),
            classes
          )

          set(Class)
        })
      }

      const unlisten = []

      if (pin.constant()) {
        const pin_data_unlisten = pin.addListener('data', set)

        unlisten.push(pin_data_unlisten)

        if (pin.ref()) {
          const pin_edit_unlisten = pin.addListener('edit', edit)

          unlisten.push(pin_edit_unlisten)
        }
      }

      const pin_unlisten = callAll(unlisten)

      deepSet(unit_pin_listener, [unitId, type, pinId], pin_unlisten)

      all_unlisten.push(pin_unlisten)
    }

    forEach(inputs, (pinId) => {
      setup_unit_pin('input', pinId)
    })

    all_unlisten.push(
      unit.addListener('destroy', (path: string[] = []) => {
        const bubble = () => {
          this.emit('destroy', [unitId, ...path])
        }

        if (
          this._destroying ||
          (this._removingUnit && this._removingUnit.has(unitId))
        ) {
          return
        }

        if (path.length > 0) {
          bubble()

          return
        }

        const fork = !this.__done

        this._removeUnit(unitId, false, false, fork, true)

        bubble()
      })
    )
    all_unlisten.push(unit.addListener('set_input', boundSetUnitInput))
    all_unlisten.push(
      unit.addListener('before_remove_input', remove_unit_input)
    )
    all_unlisten.push(unit.addListener('set_output', boundSetUnitOutput))
    all_unlisten.push(
      unit.addListener('before_remove_output', remove_unit_output)
    )
    all_unlisten.push(
      unit.addListener('rename_input', rename_unit_pin.bind(this, 'input'))
    )
    all_unlisten.push(
      unit.addListener('rename_output', rename_unit_pin.bind(this, 'output'))
    )

    const on_unit_pin_change = (type: IO, pinId: string) => {
      const pin_data_unlisten = deepGetOrDefault(
        unit_pin_listener,
        [unitId, type, pinId],
        undefined
      )

      if (pin_data_unlisten) {
        pin_data_unlisten()

        remove(all_unlisten, pin_data_unlisten)

        deepDestroy(unit_pin_listener, [unitId, type, pinId])
      }

      setup_unit_pin(type, pinId)
    }

    all_unlisten.push(
      unit.addListener(
        'set_pin_constant',
        (type: IO, pinId: string, constant: boolean) => {
          this._specSetUnitPinConstant(unitId, type, pinId, constant)

          on_unit_pin_change(type, pinId)
        }
      )
    )
    all_unlisten.push(
      unit.addListener('set_pin_ref', (type: IO, pinId: string) => {
        on_unit_pin_change(type, pinId)
      })
    )

    const selfPinNodeId = getOutputNodeId(unitId, SELF)

    const selfPin = unit.getSelfPin()

    this._pin[selfPinNodeId] = selfPin

    const on_unit_err = (err: string): void => {
      this._onUnitErr(unitId, err)
    }

    all_unlisten.push(unit.addListener('err', on_unit_err))

    const on_unit_err_removed = () => {
      const index = this._errUnitIds.indexOf(unitId)

      if (index > -1) {
        this._errUnitIds.splice(index, 1)

        if (index === 0) {
          this._nextErr()
        }
      }
    }

    all_unlisten.push(unit.prependListener('take_err', on_unit_err_removed))
    all_unlisten.push(unit.prependListener('catch_err', on_unit_err_removed))

    if (unit instanceof Graph) {
      all_unlisten.push(
        unit.prependListener(
          'fork',
          (
            forkId: string,
            spec: GraphSpec,
            bubble: boolean,
            path: string[]
          ) => {
            if (path.length === 0) {
              bubble && this._fork()

              deepSet(this._spec, ['units', unitId, 'id'], spec.id)
            }
          }
        )
      )

      unit.addListener(
        'set_pin_set_default_ignored',
        (type: IO, pinId: string, defaultIgnored: boolean) => {
          const specIgnored = deepGetOrDefault(
            this._spec,
            ['units', unitId, type, pinId, 'ignored'],
            undefined
          )

          if (specIgnored === undefined) {
            const mergeId = this.getPinMergeId(unitId, type, pinId)

            if (!mergeId) {
              this._setUnitPinIgnored(
                unitId,
                type,
                pinId,
                defaultIgnored,
                true,
                true
              )
            }
          }
        }
      )
    }

    if (unit instanceof Graph) {
      all_unlisten.push(
        unit.addListener('element', () => {
          this._onUnitElement(unitId, unitSpec, unit)
        })
      )
      all_unlisten.push(
        unit.addListener('not_element', () => {
          this._onUnitNotElement(unitId)
        })
      )
    }

    const unlisten = () => callAll(all_unlisten)()

    this._registerUnitDataSpecs(bundle)

    this._unitUnlisten[unitId] = unlisten
  }

  private _registerUnitDataSpecs = (bundle: UnitBundleSpec) => {
    const { unit } = bundle

    const { input = {} } = unit

    const specs_ = weakMerge(bundle.specs ?? {}, this.__system.specs)

    for (const specId in bundle.specs) {
      const spec = bundle.specs[specId]

      this.__system.setSpec(spec.id, spec)

      this.__system.registerUnit(spec.id)
    }

    for (const name in input) {
      const { data } = input[name]

      const specs_ = weakMerge(this.__system.specs, bundle.specs ?? {})

      if (data !== undefined) {
        const dataRef = evaluateDataValue(data, specs_, {})

        for (const path of dataRef.ref ?? []) {
          let bundle = deepGet(dataRef.data, path) as UnitBundleSpec

          bundle = unitBundleSpec(bundle.unit, specs_)

          for (const specId in bundle.specs ?? {}) {
            const spec = bundle.specs[specId]

            this.__system.setSpec(specId, spec)

            this.__system.registerUnit(specId)
          }
        }
      }
    }
  }

  private _unregisterUnitDataSpecs = (bundle: UnitBundleSpec) => {
    const { unit } = bundle

    const { input = {} } = unit

    for (const name in input) {
      const { data } = input[name]

      const specs_ = weakMerge(this.__system.specs, bundle.specs ?? {})

      if (data !== undefined) {
        const dataRef = evaluateDataValue(data, specs_, {})

        for (const path of dataRef.ref ?? []) {
          const bundle = deepGet(dataRef.data, path)

          for (const specId in bundle.specs ?? {}) {
            this.__system.unregisterUnit(specId)
          }
        }
      }
    }
  }

  private _simAddUnit(
    unitId: string,
    bundle: UnitBundleSpec,
    unit: Unit,
    parentId: string | null,
    emit: boolean,
    registerRoot: boolean = true
  ): void {
    if (unit.isElement()) {
      this.emit(
        'set_sub_component',
        {
          subComponentId: unitId,
          bundle,
        },
        []
      )

      if (registerRoot) {
        if (parentId) {
          const parentComponent = this.getUnit(parentId) as Component_

          parentComponent.registerParentRoot(
            unit as Component_,
            unitId,
            'default',
            undefined,
            emit
          )
        } else {
          this.registerRoot(unit as Component_, unitId, emit)
        }
      }

      this._simInjectSubComponent(unitId, bundle.unit, unit as Component_)
    }

    if (unit.hasErr()) {
      this._onUnitErr(unitId, unit.getErr())
    }

    if (!this._paused) {
      unit.play()
    }
  }

  private _onUnitElement(
    unitId: string,
    unitSpec: GraphUnitSpec,
    unit: Component_
  ): void {
    this.injectSubComponent(unitId, unitSpec, unit)
    this.registerRoot(unit as Component_, unitId, true)

    if (!this._element) {
      this.setElement()
    }
  }

  private _onUnitNotElement(unitId: string): void {
    const parentId = getSubComponentParentId(this._spec, unitId)
    const unit = this.getUnit(unitId) as Component_

    this._specRemoveSubComponent(unitId, parentId)

    if (parentId) {
      const parent = this.getUnit(parentId)

      ;(parent as Component_).unregisterParentRoot(unit, unitId, true)
    }

    if (this._element) {
      if (!isComponentSpec(this._spec)) {
        this.setNotElement()
      }
    }
  }

  public removeUnit(
    unitId: string,
    emit: boolean = true,
    propagate: boolean = false,
    destroy: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): Unit {
    const unit = this.getUnit(unitId)

    const unitBundle = unit.getUnitBundleSpec({})

    this._removeUnit(unitId, propagate, destroy, fork, bubble)

    emit && this.edit('remove_unit', unitId, unitBundle, unit, [], id)

    return unit
  }

  private _memRemoveUnitFromMerges(unitId: string): void {
    const merges = this._unitToMerge[unitId]

    for (const mergeId of merges) {
      this._memRemoveUnitFromMerge(unitId, mergeId)
    }
  }

  private _simRemoveUnitFromMerges(unitId: string): void {
    const merges = this._unitToMerge[unitId]

    for (const mergeId of merges) {
      this._simRemoveUnitFromMerge(unitId, mergeId)
    }
  }

  private _removeUnitFromMerge(unitId: string, mergeId: string): void {
    this._simRemoveUnitFromMerge(unitId, mergeId)
    this._memRemoveUnitFromMerge(unitId, mergeId)
  }

  private _memRemoveUnitFromMerge(unitId: string, mergeId: string): void {
    this._forEachUnitPinOnMerge(unitId, mergeId, (type, pinId) => {
      this._memRemovePinFromMerge(mergeId, unitId, type, pinId)
    })
  }

  private _simRemoveUnitFromMerge(
    unitId: string,
    mergeId: string,
    propagate: boolean = true
  ): void {
    this._forEachUnitPinOnMerge(unitId, mergeId, (type, pinId) => {
      this._simRemovePinFromMerge(mergeId, unitId, type, pinId, propagate)
    })
  }

  private _specRemoveUnitFromMerge(unitId: string, mergeId: string): void {
    this._forEachUnitPinOnMerge(unitId, mergeId, (type, pinId) => {
      this._specRemovePinFromMerge(mergeId, unitId, type, pinId)
    })
  }

  private _forEachUnitPinOnMerge(
    unitId: string,
    mergeId: string,
    callback: (type: IO, pinId: string) => void
  ): void {
    const merge = this.getMergeSpec(mergeId)

    const mergeUnit = merge[unitId]

    if (mergeUnit) {
      forIOObjKV(mergeUnit, (type, pinId) => {
        callback(type, pinId)
      })
    }
  }

  private _removeUnit(
    unitId: string,
    propagate: boolean = false,
    destroy: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): Unit {
    // console.log('_removeUnit', unitId, propagate, destroy, fork)

    const unit = this.getUnit(unitId)

    this._removingUnit = this._removingUnit ?? new Set()
    this._removingUnit.add(unitId)

    fork && this._fork(undefined, true, bubble)

    this.emit('before_remove_unit', unitId, unit, [])

    const isComponent = this._isUnitComponent(unitId)

    this._simRemoveUnit(unitId, true, propagate)
    this._memRemoveUnit(unitId)
    this._specRemoveUnit(unitId, isComponent)

    destroy && unit.destroy()

    if (this.isElement()) {
      if (isComponent) {
        if (!isComponentSpec(this._spec)) {
          this.setNotElement()
        }
      }
    }

    this._removingUnit.delete(unitId)
    if (!this._removingUnit.size) {
      this._removingUnit = undefined
    }

    return unit
  }

  private _specRemoveUnit(unitId: string, removeComponent: boolean): void {
    // console.log('Graph', '_specRemoveUnit', unitId, removeComponent)

    if (removeComponent) {
      const parentId = getSubComponentParentId(this._spec, unitId)

      this._specRemoveSubComponentFromParent(unitId)
      this._specRemoveSubComponent(unitId, parentId)
    }

    this._specUnplugUnit(unitId)

    delete this._spec.units[unitId]
  }

  private _memRemoveUnit(
    unitId: string,
    removeFromMerge: boolean = true
  ): void {
    // console.log('_memRemoveUnit', unitId, removeFromMerge)

    const unit = this.getUnit(unitId)

    const bundle = unit.getUnitBundleSpec()

    this._unregisterUnitDataSpecs(bundle)

    const unlisten = this._unitUnlisten[unitId]

    unlisten()

    if (removeFromMerge) {
      this._memUnplugUnit(unitId)
    }

    unit.setParent(null)

    delete this._unitToMergeCount[unitId]
    delete this._unitToMerge[unitId]
    delete this._unitUnlisten[unitId]
    delete this._pinToMerge[unitId]
    delete this._unit[unitId]
  }

  private _simRemoveUnit(
    unitId: string,
    emit: boolean,
    propagate: boolean
  ): void {
    const unit = this.getUnit(unitId)

    if (unit.hasErr()) {
      this._removeErrUnit(unitId)
    }

    const exposedOutputId: string = this.getExposedOutput({
      unitId,
      pinId: SELF,
      kind: 'output',
    })

    this._simUnplugUnit(unitId, propagate)

    if (propagate) {
      if (exposedOutputId) {
        this.takeOutput(exposedOutputId)
      }
    }

    if (unit.isElement()) {
      const subComponentSpec = this._spec.component?.subComponents[unitId] ?? {}

      const parentId = getSubComponentParentId(this._spec, unitId)

      const component = this.getSubComponent(unitId)

      const { children = [] } = subComponentSpec

      for (const childId of children) {
        const child = this.getSubComponent(childId)

        this._simSubComponentRemoveChild(unitId, childId, emit)

        this.registerRoot(child, childId, emit)
      }

      if (parentId) {
        const parent = this.getSubComponent(parentId)

        parent.unregisterParentRoot(component, unitId, emit)
      }

      this._simRemoveSubComponentFromParent(unitId, emit)
    }
  }

  private _specUnplugUnit(unitId: string): void {
    const { merges } = this._spec

    const _merges = clone(merges)

    forEachPinOnMerges(_merges, (mergeId, mergeUnitId, type, pinId) => {
      const merge = _merges[mergeId]

      if (mergeUnitId === unitId) {
        if (merge) {
          delete merge[unitId]

          const mergePinCount = getMergePinCount(merge)

          if (mergePinCount < 2) {
            const mergeInputPlug = this.findMergeExposedSubPin('input', mergeId)
            const mergeOutputPlug = this.findMergeExposedSubPin(
              'output',
              mergeId
            )

            const mergeSpec = clone(this.getMergeSpec(mergeId))

            delete mergeSpec[unitId]

            const otherMergeUnitId = getObjSingleKey(mergeSpec)
            const otherMergeUnitPinType = getObjSingleKey(
              mergeSpec?.[otherMergeUnitId] ?? {}
            ) as IO
            const otherMergeUnitPinId = getObjSingleKey(
              mergeSpec?.[otherMergeUnitId]?.[otherMergeUnitPinType] ?? {}
            )

            this._specRemoveMerge(mergeId)

            if (otherMergeUnitId) {
              if (mergeInputPlug) {
                this._specPlugPin(
                  'input',
                  mergeInputPlug.pinId,
                  mergeInputPlug.subPinId,
                  {
                    unitId: otherMergeUnitId,
                    pinId: otherMergeUnitPinId,
                    kind: otherMergeUnitPinType,
                  }
                )
              }

              if (mergeOutputPlug) {
                this._specPlugPin(
                  'output',
                  mergeOutputPlug.pinId,
                  mergeOutputPlug.subPinId,
                  {
                    unitId: otherMergeUnitId,
                    pinId: otherMergeUnitPinId,
                    kind: otherMergeUnitPinType,
                  }
                )
              }
            }
          } else {
            this._specRemoveUnitFromMerge(unitId, mergeId)
          }
        }
      }
    })

    this._forEachSpecPinPlug((type, pinId, subPinId, subPinSpec) => {
      if (subPinSpec.unitId === unitId) {
        this._specUnplugPin(type, pinId, subPinId)
      }
    })
  }

  private _simUnplugUnit(unitId: string, propagate: boolean): void {
    const unitToMerge = this._unitToMerge[unitId] || new Set()
    const unitToMergeCount = this._unitToMergeCount[unitId] || {}

    for (const mergeId of unitToMerge) {
      const unitMergeCount = unitToMergeCount[mergeId]

      const mergePinCount = this.getMergePinCount(mergeId)

      if (mergePinCount - unitMergeCount < 2) {
        const mergeInputPlug = this.findMergeExposedSubPin('input', mergeId)
        const mergeOutputPlug = this.findMergeExposedSubPin('output', mergeId)

        const mergeSpec = clone(this.getMergeSpec(mergeId))

        delete mergeSpec[unitId]

        const otherMergeUnitId = getObjSingleKey(mergeSpec)
        const otherMergeUnitPinType = getObjSingleKey(
          mergeSpec?.[otherMergeUnitId] ?? {}
        ) as IO
        const otherMergeUnitPinId = getObjSingleKey(
          mergeSpec?.[otherMergeUnitId]?.[otherMergeUnitPinType] ?? {}
        )

        this._simRemoveMerge(mergeId, propagate)

        if (otherMergeUnitId) {
          if (mergeInputPlug) {
            this._simPlugPin(
              'input',
              mergeInputPlug.pinId,
              mergeInputPlug.subPinId,
              {
                unitId: otherMergeUnitId,
                pinId: otherMergeUnitPinId,
                kind: otherMergeUnitPinType,
              },
              undefined,
              false
            )
          }

          if (mergeOutputPlug) {
            this._simPlugPin(
              'output',
              mergeOutputPlug.pinId,
              mergeOutputPlug.subPinId,
              {
                unitId: otherMergeUnitId,
                pinId: otherMergeUnitPinId,
                kind: otherMergeUnitPinType,
              },
              undefined,
              false
            )
          }
        }
      } else {
        this._simRemoveUnitFromMerge(unitId, mergeId, propagate)
      }
    }

    this._forEachSpecPinPlug((type, pinId, subPinId, subPinSpec) => {
      if (subPinSpec.unitId === unitId) {
        this._simUnplugPin(type, pinId, subPinId, propagate)
      }
    })
  }

  private _addUnitMerges(
    merges: GraphUnitMerges,
    propagate: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    forEachValueKey(merges, (merge, mergeId) => {
      if (this.hasMerge(mergeId)) {
        forEachPinOnMerge(merge, (mergeUnitId, type, pinId) => {
          if (this.hasMergePin(mergeId, mergeUnitId, type, pinId)) {
            //
          } else {
            this._addPinToMerge(
              mergeId,
              mergeUnitId,
              type,
              pinId,
              propagate,
              fork,
              bubble
            )
          }
        })
      } else {
        this._addMerge(merge, mergeId, propagate, fork, bubble)
      }
    })
  }

  private _initMerges(merges: GraphMergesSpec): void {
    forEachObjKV(merges, this._initMerge.bind(this))
  }

  private _initMerge(mergeId: string, mergeSpec: GraphMergeSpec): void {
    // console.log('Graph', '_initMerge', mergeId, mergeSpec)
    const merge = this._createMerge(mergeId)

    this._memAddMerge(mergeId, mergeSpec, merge)
    this._simAddMerge(mergeId, mergeSpec, merge)
  }

  public addMerge(
    mergeSpec: GraphMergeSpec,
    mergeId: string,
    emit: boolean = true,
    propagate: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    // console.log('Graph', 'addMerge', mergeId, mergeSpec, emit, propagate, fork)

    const merge = this._addMerge(mergeSpec, mergeId, propagate, fork)

    emit && this.edit('add_merge', mergeId, mergeSpec, merge, [], id)
  }

  private _memUnplugUnit(unitId: string) {
    const unitToMerge = clone(this._unitToMerge[unitId] || new Set<string>())
    const unitToMergeCount = clone(this._unitToMergeCount[unitId] || {})

    const unitToPlug = clone(this._pinToPlug[unitId] ?? {})

    forIOObjKV(unitToPlug, (kind, unitPinId, { pinId, subPinId, type }) => {
      this._memUnplugPin(type, pinId, subPinId)
    })

    for (const mergeId of unitToMerge) {
      const unitMergeCount = unitToMergeCount[mergeId]

      const mergePinCount = this.getMergePinCount(mergeId)

      if (mergePinCount - unitMergeCount < 2) {
        this._memRemoveMerge(mergeId)
      } else {
        this._memRemoveUnitFromMerge(unitId, mergeId)
      }
    }
  }

  private _createMerge(mergeId: string): Merge {
    const merge = new Merge(this.__system)

    this._merge[mergeId] = merge

    this._ensureMergePin('input', mergeId)

    if (!this._paused) {
      merge.play()
    }

    return merge
  }

  private _pinToPlug: Dict<
    IOOf<Dict<{ pinId: string; subPinId: string; type: IO }>>
  > = {}

  private _addMerge(
    mergeSpec: GraphMergeSpec,
    mergeId: string,
    propagate: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): Merge {
    // console.log('Graph', '_addMerge', mergeId, mergeSpec, propagate)

    fork && this._fork(undefined, true, bubble)

    const merge = this._createMerge(mergeId)

    this.emit('before_add_merge', mergeId, mergeSpec, merge, [])

    const plugs: { type: IO; pinId: string; subPinId: string }[] = []

    forEachPinOnMerge(mergeSpec, (unitId, type, pinId) => {
      const plug = deepGetOrDefault(
        this._pinToPlug,
        [unitId, type, pinId],
        undefined
      )

      if (plug) {
        plugs.push({
          type: plug.type,
          pinId: plug.pinId,
          subPinId: plug.subPinId,
        })

        this._unplugPin(
          plug.type,
          plug.pinId,
          plug.subPinId,
          false,
          false,
          false
        )
      }
    })

    this._specAddMerge(mergeId, mergeSpec, merge)
    this._memAddMerge(mergeId, mergeSpec, merge)
    this._simAddMerge(mergeId, mergeSpec, merge, propagate)

    forEach(plugs, (plug) => {
      this._plugPin(
        plug.type,
        plug.pinId,
        plug.subPinId,
        { mergeId },
        undefined,
        propagate
      )
    })

    return merge
  }

  private _specAddMerge(
    mergeId: string,
    mergeSpec: GraphMergeSpec,
    merge: Merge
  ): void {
    // console.log('Graph', '_specAddMerge', mergeId, mergeSpec)

    deepSet(this._spec, ['merges', mergeId], mergeSpec)

    forEachValueKey(mergeSpec, ({ input, output }, unitId) => {
      forEachValueKey(input || {}, (_, inputId) => {
        this._specAddPinToMerge(mergeId, unitId, 'input', inputId)
      })
      forEachValueKey(output || {}, (_, outputId) => {
        this._specAddPinToMerge(mergeId, unitId, 'output', outputId)
      })
    })
  }

  private _memAddMerge(
    mergeId: string,
    mergeSpec: GraphMergeSpec,
    merge: Merge
  ): void {
    // console.log('Graph', '_memAddMerge', mergeId)

    this._merge[mergeId] = merge

    forEachValueKey(mergeSpec, ({ input, output }, unitId) => {
      forEachValueKey(input || {}, (_, inputId) => {
        this._memAddPinToMerge(mergeId, unitId, 'input', inputId)
      })
      forEachValueKey(output || {}, (_, outputId) => {
        this._memAddPinToMerge(mergeId, unitId, 'output', outputId)
      })
    })
  }

  private _simAddMerge(
    mergeId: string,
    mergeSpec: GraphMergeSpec,
    merge: Merge<any>,
    propagate?: boolean
  ): void {
    // console.log('Graph', '_simAddMerge', mergeId, mergeSpec, propagate)

    forEachValueKey(mergeSpec, ({ input, output }, unitId) => {
      forEachValueKey(input || {}, (_, inputId) => {
        this._simAddPinToMerge(mergeId, unitId, 'input', inputId, propagate)
      })
      forEachValueKey(output || {}, (_, outputId) => {
        this._simAddPinToMerge(mergeId, unitId, 'output', outputId, propagate)
      })
    })
  }

  private _simAddPinToMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string,
    propagate: boolean = true
  ): void {
    const pinNodeId = getPinNodeId(unitId, type, pinId)

    propagate = propagate || this.isUnitRefPin(unitId, type, pinId)

    this._simSetBranch(mergeId, type, pinNodeId, propagate)
  }

  private _specAddPinToMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string
  ): void {
    // console.log('Graph', '_specAddPinToMerge', mergeId, unitId, type, pinId)

    deepSet(this._spec, ['merges', mergeId, unitId, type, pinId], true)
  }

  private _memAddPinToMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string
  ): void {
    // console.log('Graph', '_memAddPinToMerge', mergeId, unitId, type, pinId)

    if (isSelfPin(type, pinId)) {
      this._mergeToSelfUnit[mergeId] = unitId
      this._selfUniToMerge[unitId] = mergeId
    }

    this._mergePinCount[mergeId] = this._mergePinCount[mergeId] || {
      input: 0,
      output: 0,
    }
    this._mergePinCount[mergeId][type] = this._mergePinCount[mergeId][type] || 0
    this._mergePinCount[mergeId][type]++

    this._unitToMerge[unitId] = this._unitToMerge[unitId] || new Set()
    this._unitToMerge[unitId].add(mergeId)

    this._unitToMergeCount[unitId] = this._unitToMergeCount[unitId] || {}
    this._unitToMergeCount[unitId][mergeId] =
      this._unitToMergeCount[unitId][mergeId] || 0
    this._unitToMergeCount[unitId][mergeId]++

    deepSet(this._pinToMerge, [unitId, type, pinId], mergeId)

    const pinNodeId = getPinNodeId(unitId, type, pinId)

    this._memSetBranch(mergeId, type, pinNodeId)
  }

  private _memRemoveMerge(mergeId: string): void {
    // console.log('Graph', '_memRemoveMerge', mergeId)

    this._memRemoveAllMergePlug(mergeId)
    this._memRemoveAllMergePin(mergeId)
    this._memRemoveAllMergeRef(mergeId)

    const mergeInputNodeId = getMergePinNodeId(mergeId, 'input')
    const mergeOutputNodeId = getMergePinNodeId(mergeId, 'output')

    delete this._pin[mergeInputNodeId]
    delete this._pin[mergeOutputNodeId]

    delete this._merge[mergeId]
    delete this._mergePinCount[mergeId]
  }

  private _specRemoveMerge(mergeId: string): void {
    // console.log('Graph', '_specRemoveMerge', mergeId)

    this._specRemoveAllMergePlug(mergeId)
    this._specRemoveAllMergePin(mergeId)

    removeMerge({ mergeId }, this._spec)
  }

  private _memRemoveAllMergePlug(mergeId: string) {
    this._forEachSpecPinPlug((type, id, subPinId, subPinSpec) => {
      if (subPinSpec.mergeId === mergeId) {
        this._memUnplugPin(type, id, subPinId)
      }
    })
  }

  private _specRemoveAllMergePlug(mergeId: string) {
    this._forEachSpecPinPlug((type, id, subPinId, subPinSpec) => {
      if (subPinSpec.mergeId === mergeId) {
        this._specUnplugPin(type, id, subPinId)
      }
    })
  }

  private _memRemoveAllMergeRef(mergeId: string): void {
    const selfUnitId = this._mergeToSelfUnit[mergeId]

    if (selfUnitId) {
      delete this._mergeToSelfUnit[mergeId]
      delete this._selfUniToMerge[selfUnitId]
    }
  }

  private _memRemoveAllMergePin(mergeId: string): void {
    const merge = clone(this._spec.merges[mergeId])

    forEachValueKey(merge, ({ input, output }, unitId) => {
      forEachValueKey(input || {}, (_, inputId: string) => {
        this._memRemovePinFromMerge(mergeId, unitId, 'input', inputId)
      })
      forEachValueKey(output || {}, (_, outputId: string) => {
        this._memRemovePinFromMerge(mergeId, unitId, 'output', outputId)
      })
    })
  }

  private _specRemoveAllMergePin(mergeId: string): void {
    const merge = clone(this._spec.merges[mergeId])

    forEachValueKey(merge, ({ input, output }, unitId) => {
      forEachValueKey(input || {}, (_, inputId: string) => {
        this._specRemovePinFromMerge(mergeId, unitId, 'input', inputId)
      })
      forEachValueKey(output || {}, (_, outputId: string) => {
        this._specRemovePinFromMerge(mergeId, unitId, 'output', outputId)
      })
    })
  }

  private _memPostRemoveMerge(mergeId: string): void {
    this._forEachSpecPinPlug(
      (
        type: IO,
        pinId: string,
        subPinId: string,
        subPinSpec: GraphSubPinSpec
      ) => {
        if (subPinSpec.mergeId === mergeId) {
          this._memPlugEmptyPin(type, pinId, subPinId)
        }
      }
    )
  }

  public memIsUnitRefPin(unitId: string, type: IO, pinId: string): boolean {
    const unit = this.getUnit(unitId)

    const isRefPin = unit.hasRefPinNamed(type, pinId)

    return isRefPin
  }

  private _getUnitSpec(unitId: string): Spec {
    const graphUnitSpec = this.getGraphUnitSpec(unitId)

    const { id } = graphUnitSpec

    const unitSpec = this.__system.getSpec(id)

    return unitSpec
  }

  private getUnitSpecId(unitId: string): string {
    const graphUnitSpec = this.getGraphUnitSpec(unitId)

    const { id } = graphUnitSpec

    return id
  }

  private getUnitSpec(unitId: string): Spec {
    const { getSpec } = this.__system

    const graphUnitSpec = this.getGraphUnitSpec(unitId)

    const { id } = graphUnitSpec

    return getSpec(id)
  }

  public isUnitRefPin(unitId: string, type: IO, pinId: string): boolean {
    const unit = this.getUnit(unitId)

    const isRefPin = unit.isPinRef(type, pinId) ?? false

    return isRefPin
  }

  public isUnitRefInput(unitId: string, pinId: string): boolean {
    const unit = this.getUnit(unitId)
    const isRefPin = unit.hasRefInputNamed(pinId)
    return isRefPin
  }

  public addPinToMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string,
    emit: boolean = true,
    propagate: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._addPinToMerge(mergeId, unitId, type, pinId, propagate, fork, bubble)

    emit && this.edit('add_pin_to_merge', mergeId, unitId, type, pinId, [], id)
  }

  private _addPinToMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string,
    propagate: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    // console.log(
    //   'Graph',
    //   '_addPinToMerge',
    //   mergeId,
    //   unitId,
    //   type,
    //   pinId,
    //   propagate
    // )

    this._validateMergeId(mergeId)
    this._validateUnitId(unitId)

    const plug = deepGetOrDefault(
      this._pinToPlug,
      [unitId, type, pinId],
      undefined
    )

    if (plug) {
      this._unplugPin(type, plug.pinId, plug.subPinId, propagate, fork, bubble)
    }

    this._specAddPinToMerge(mergeId, unitId, type, pinId)
    this._memAddPinToMerge(mergeId, unitId, type, pinId)
    this._simAddPinToMerge(mergeId, unitId, type, pinId, propagate)

    if (plug) {
      this._plugPin(
        type,
        plug.pinId,
        plug.subPinId,
        { mergeId },
        undefined,
        propagate
      )
    }
  }

  public removeMerge(
    mergeId: string,
    emit: boolean = true,
    propagate: boolean = false,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    // console.log('Graph', 'removeMerge', mergeId, emit, propagate, fork)

    const mergeSpec = this.getMergeSpec(mergeId)

    const merge = this._removeMerge(mergeId, propagate, fork, bubble)

    emit && this.edit('remove_merge', mergeId, mergeSpec, merge, [], id)
  }

  public _removeMerge(
    mergeId: string,
    propagate: boolean = false,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): Merge {
    // console.log('Graph', '_removeMerge', mergeId, propagate)

    fork && this._fork(undefined, true, bubble)

    this._validateMergeId(mergeId)

    const merge = this.getMerge(mergeId)
    const mergeSpec = this.getMergeSpec(mergeId)

    this.emit('before_remove_merge', mergeId, mergeSpec, merge, [])

    this._simRemoveMerge(mergeId, propagate)
    this._memRemoveMerge(mergeId)
    this._specRemoveMerge(mergeId)

    merge.destroy()

    return merge
  }

  private _simRemoveMerge(mergeId: string, propagate: boolean) {
    // console.log('Graph', '_simRemoveMerge', mergeId, propagate)
    //
    const merge = this.getMerge(mergeId)

    this._simRemoveAllPlugsFromMerge(mergeId, propagate)
    this._simRemoveAllPinsFromMerge(mergeId, propagate)
  }

  private _simRemoveAllPlugsFromMerge(
    mergeId: string,
    propagate: boolean = true
  ) {
    this._forEachSpecPinPlug(
      (
        type: IO,
        pinId: string,
        subPinId: string,
        subPinSpec: GraphSubPinSpec
      ) => {
        if (subPinSpec.mergeId === mergeId) {
          this._simUnplugPin(type, pinId, subPinId, propagate)
        }
      }
    )
  }

  private _forEachSpecPinPlug(
    callback: (
      type: IO,
      pinId: string,
      subPinId: string,
      subPinSpec: GraphSubPinSpec
    ) => void
  ) {
    this._forEachSpecPinOfType(
      'input',
      (pinId: string, subPinId: string, subPinSpec: GraphSubPinSpec) => {
        callback('input', pinId, subPinId, subPinSpec)
      }
    )
    this._forEachSpecPinOfType(
      'output',
      (pinId: string, subPinId: string, subPinSpec: GraphSubPinSpec) => {
        callback('output', pinId, subPinId, subPinSpec)
      }
    )
  }

  private _forEachSpecPinOfType(
    type: IO,
    callback: (
      pinId: string,
      subPinId: string,
      subPinSpec: GraphSubPinSpec
    ) => void
  ) {
    forEachValueKey(this._spec[`${type}s`] || {}, ({ plug }, pinId) => {
      for (const subPinId in plug) {
        const subPinSpec = plug[subPinId]

        callback(pinId, subPinId, subPinSpec)
      }
    })
  }

  private _simRemoveAllPinsFromMerge(
    mergeId: string,
    propagate: boolean
  ): void {
    const merge = clone(this._spec.merges[mergeId])

    forEachValueKey(merge, ({ input, output }, unitId) => {
      forEachValueKey(output || {}, (_, outputId) => {
        this._simRemovePinFromMerge(mergeId, unitId, 'output', outputId, false)
      })
      forEachValueKey(input || {}, (_, inputId) => {
        this._simRemovePinFromMerge(
          mergeId,
          unitId,
          'input',
          inputId,
          propagate
        )
      })
    })
  }

  public removePinFromMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string,
    emit: boolean = true,
    propagate: boolean = false,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    this._removePinFromMerge(
      mergeId,
      unitId,
      type,
      pinId,
      propagate,
      fork,
      bubble
    )

    emit &&
      this.edit('remove_pin_from_merge', mergeId, unitId, type, pinId, [], id)
  }

  private _removePinFromMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string,
    propagate: boolean = false,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    // console.log('Graph', '_removePinFromMerge', mergeId, unitId, type, pinId)

    fork && this._fork(undefined, true, bubble)

    this._validateMergeId(mergeId)
    this._validateUnitId(unitId)

    this._simRemovePinFromMerge(mergeId, unitId, type, pinId, propagate)
    this._memRemovePinFromMerge(mergeId, unitId, type, pinId)
    this._specRemovePinFromMerge(mergeId, unitId, type, pinId)
  }

  public removePinOrMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string,
    emit: boolean = true,
    propagate: boolean = true
  ) {
    const mergePinCount = this.getMergePinCount(mergeId)

    if (mergePinCount > 2) {
      this.removePinFromMerge(mergeId, unitId, type, pinId, emit, propagate)
    } else {
      this.removeMerge(mergeId, propagate, emit)
    }
  }

  private _removePinOrMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string,
    propagate: boolean,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    const mergePinCount = this.getMergePinCount(mergeId)

    if (mergePinCount > 2) {
      this._removePinFromMerge(
        mergeId,
        unitId,
        type,
        pinId,
        propagate,
        fork,
        bubble
      )
    } else {
      this._removeMerge(mergeId, propagate, fork, bubble)
    }
  }

  private _memRemovePinFromMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string
  ): void {
    // console.log('Graph', '_memRemovePinFromMerge', mergeId, unitId, type, pinId)

    const pinNodeId = getPinNodeId(unitId, type, pinId)

    this._memRemoveBranch(mergeId, type, pinNodeId)

    if (type === 'input') {
      //
    } else {
      if (pinId === SELF) {
        delete this._mergeToSelfUnit[mergeId]
        delete this._selfUniToMerge[unitId]
      }
    }

    this._mergePinCount[mergeId][type]--

    if (this._mergePinCount[mergeId][type] === 0) {
      delete this._mergePinCount[mergeId][type]
    }

    this._unitToMergeCount[unitId][mergeId]--

    if (this._unitToMergeCount[unitId][mergeId] === 0) {
      delete this._unitToMergeCount[unitId][mergeId]

      this._unitToMerge[unitId].delete(mergeId)
    }

    delete this._pinToMerge[unitId]?.[type]?.[pinId]

    if (isEmptyObject(this._pinToMerge[unitId]?.[type] ?? {})) {
      delete this._pinToMerge[unitId]?.[type]
    }

    if (isEmptyObject(this._pinToMerge[unitId] ?? {})) {
      delete this._pinToMerge[unitId]
    }
  }

  private _specRemovePinFromMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string
  ): void {
    // console.log(
    //   'Graph',
    //   '_specRemovePinFromMerge',
    //   mergeId,
    //   unitId,
    //   type,
    //   pinId
    // )

    removePinFromMerge({ mergeId, unitId, type, pinId }, this._spec)
  }

  private _simRemovePinFromMerge(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string,
    propagate: boolean = true
  ): void {
    // console.log('Graph', '_simRemovePinFromMerge', mergeId, unitId, type, pinId)

    const pinNodeId = getPinNodeId(unitId, type, pinId)

    this._simRemoveBranch(mergeId, type, pinNodeId, propagate)

    if (
      propagate ||
      isSelfPin(type, pinId) ||
      this.isUnitRefPin(unitId, type, pinId)
    ) {
      const pin = this._pin[pinNodeId]

      const mergeSpec = this.getMergeSpec(mergeId)

      if (this.isUnitRefPin(unitId, type, pinId)) {
        if (type === 'output') {
          forEachInputOnMerge(mergeSpec, (unitId, pinId): void => {
            this._removeUnitPinData(unitId, 'input', pinId)
          })
        } else {
          pin.take()
        }
      } else {
        pin.take()
      }
    }
  }

  public isPinMergedTo(
    mergeId: string,
    unitId: string,
    type: IO,
    pinId: string
  ) {
    const merges = this._spec.merges || {}
    return (
      !!merges[mergeId] &&
      merges[mergeId][unitId] &&
      merges[mergeId][unitId][type] &&
      merges[mergeId][unitId][type][pinId]
    )
  }

  public setUnitPinSetId(
    unitId: string,
    type: IO,
    pinId: string,
    newPinId: string,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._setUnitPinSetId(unitId, type, pinId, newPinId, fork, bubble)

    emit &&
      this.edit('set_unit_pin_set_id', unitId, type, pinId, newPinId, [], id)
  }

  private _setUnitPinSetId(
    unitId: string,
    type: IO,
    pinId: string,
    newPinId: string,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    const unit = this.getUnit(unitId) as Graph

    unit.setPinSetId(type, pinId, newPinId, fork, bubble)
  }

  public setUnitPinConstant(
    unitId: string,
    type: IO,
    pinId: string,
    constant: boolean,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    this._setUnitPinConstant(unitId, type, pinId, constant, fork, bubble)

    const data = this.getUnitPinData(unitId, type, pinId)

    emit &&
      this.edit(
        'set_unit_pin_constant',
        unitId,
        type,
        pinId,
        constant,
        data,
        [],
        id
      )
  }

  private _setUnitPinConstant(
    unitId: string,
    type: IO,
    pinId: string,
    constant: boolean,
    fork: boolean,
    bubble: boolean
  ) {
    fork && this._fork(undefined, true, bubble)

    this._specSetUnitPinConstant(unitId, type, pinId, constant)

    if (!constant) {
      const data = deepGetOrDefault(
        this._spec,
        ['units', unitId, type, pinId, 'data'],
        undefined
      )

      if (data !== undefined) {
        removeUnitPinData({ unitId, type, pinId }, this._spec)
      }
    }

    const unit = this.getUnit(unitId)

    unit.setPinConstant(type, pinId, constant)
  }

  private _specSetUnitPinConstant(
    unitId: string,
    type: IO,
    pinId: string,
    constant: boolean
  ) {
    setUnitPinConstant({ unitId, type, pinId, constant }, this._spec)
  }

  public setUnitInputConstant(
    unitId: string,
    pinId: string,
    constant: boolean,
    ...extra: any[]
  ) {
    this.setUnitPinConstant(unitId, 'input', pinId, constant, ...extra)
  }

  public setUnitOutputConstant(
    unitId: string,
    pinId: string,
    constant: boolean,
    ...extra: any[]
  ) {
    this.setUnitPinConstant(unitId, 'output', pinId, constant, ...extra)
  }

  public setUnitInputIgnored(
    unitId: string,
    pinId: string,
    ignored: boolean
  ): void {
    this.setUnitPinIgnored(unitId, 'input', pinId, ignored)
  }

  public setUnitOutputIgnored(
    unitId: string,
    pinId: string,
    ignored: boolean
  ): void {
    this.setUnitPinIgnored(unitId, 'output', pinId, ignored)
  }

  public setUnitPinIgnored(
    unitId: string,
    type: IO,
    pinId: string,
    ignored: boolean,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._setUnitPinIgnored(unitId, type, pinId, ignored, fork, bubble)

    this.edit('set_unit_pin_ignored', unitId, type, pinId, ignored, [], id)
  }

  private _setUnitPinIgnored(
    unitId: string,
    type: IO,
    pinId: string,
    ignored: boolean,
    fork: boolean,
    bubble: boolean
  ): void {
    fork && this._fork(undefined, true, bubble)

    this._specSetUnitPinIgnored(unitId, type, pinId, ignored)
    this._simSetUnitPinIgnored(unitId, type, pinId, ignored, fork)
  }

  private _specSetUnitPinIgnored(
    unitId: string,
    type: IO,
    pinId: string,
    ignored: boolean
  ): void {
    deepSet(this._spec, ['units', unitId, type, pinId, 'ignored'], ignored)
  }

  private _simSetUnitPinIgnored(
    unitId: string,
    type: IO,
    pinId: string,
    ignored: boolean,
    fork: boolean
  ) {
    const unit = this.getUnit(unitId)

    if (ignored) {
      forEachPinOnMerges(
        this._spec.merges ?? {},
        (mergeId, _unitId, _type, _pinId) => {
          if (_unitId === unitId && _type === type && _pinId === pinId) {
            this._removePinFromMerge(mergeId, unitId, type, pinId)
          }
        }
      )

      forEachValueKey(this._spec[`${type}s`] || {}, ({ plug }, id) => {
        for (const subPinId in plug) {
          const subPinSpec = plug[subPinId]

          if (subPinSpec.unitId === unitId && subPinSpec.pinId === pinId) {
            this._unplugPin(type, id, subPinId, false, false, false)

            break
          }
        }
      })
    }

    unit.setPinIgnored(type, pinId, ignored)
  }

  public setUnitId(
    unitId: string,
    newUnitId: string,
    name: string,
    specId: string,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._setUnitId(unitId, newUnitId, name, specId)

    this.edit('set_unit_id', unitId, newUnitId, name, specId, [], id)

    const unit = this.getUnit(newUnitId) as Graph

    unit.setName(name, true, false)
  }

  public setName(
    name: string,
    emit: boolean = true,
    fork: boolean = true,
    id: string = ''
  ) {
    this._setName(name, fork)

    emit && this.edit('set_name', name, [], id)
  }

  private _setName(
    name: string,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    fork && this._fork(undefined, true, bubble)

    this._specSetName(name)
  }

  private _specSetName(name: string) {
    this._spec.name = name
  }

  public _setUnitId(
    unitId: string,
    newUnitId: string,
    name: string,
    specId: string
  ): void {
    const unit = this.getUnit(unitId) as Graph

    unit.fork(specId, false, false)

    const newUnitMerges = clone(this.getUnitMergesSpec(unitId))
    const newUnitPlugs = clone(this.getUnitPlugsSpec(unitId))

    renameUnitInMerges(unitId, newUnitMerges, newUnitId)

    const isComponent = unit.isElement()

    const componentParentId =
      isComponent && this._getSubComponentParentId(unitId)
    const componentParentIndex =
      isComponent && this._getSubComponentParentIndex(unitId)
    const componentParentSlotName =
      isComponent && this._getSubComponentSlotName(unitId)

    this._removeUnit(unitId, false, false) as Graph

    this._addUnit(newUnitId, unit, null, null)
    this._addUnitMerges(newUnitMerges, false)
    this._addUnitPlugs(newUnitId, newUnitPlugs, false)

    if (componentParentId) {
      this._moveSubComponent(
        componentParentId,
        newUnitId,
        componentParentIndex,
        componentParentSlotName,
        true,
        false,
        false
      )
    }
  }

  private _addUnitPlugs(
    unitId: string,
    plugs: GraphUnitPlugs,
    propagate: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    forIOObjKV(
      plugs,
      (type: IO, pinId: string, plugSpecs: GraphPlugOuterSpec[]) => {
        for (const plugSpec of plugSpecs) {
          this._plugPin(
            plugSpec.type,
            plugSpec.pinId,
            plugSpec.subPinId,
            {
              unitId,
              pinId,
              kind: type,
            },
            undefined,
            propagate,
            fork,
            bubble
          )
        }
      }
    )
  }

  public setPlugData(
    type: IO,
    pinId: string,
    subPinId: string,
    data: any,
    propagate: boolean = true
  ): void {
    const pin = this.getPlug(type, pinId, subPinId)

    pin.push(data)
  }

  private _noFork: boolean = false

  public setUnitPinData(
    unitId: string,
    type: IO,
    pinId: string,
    data: any,
    propagate: boolean = true,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    this._setUnitPinData(unitId, type, pinId, data, propagate, fork, bubble)

    emit && this.edit('set_unit_pin_data', unitId, type, pinId, data, [], id)
  }

  private _setUnitPinData(
    unitId: string,
    type: IO,
    pinId: string,
    data: any,
    propagate: boolean,
    fork: boolean,
    bubble: boolean
  ) {
    const unit = this.getUnit(unitId)

    if (unit.hasInputNamed(pinId) && unit.isPinConstant(type, pinId)) {
      fork && this._fork(undefined, true, bubble)
    }

    this._specSetUnitPinData(unitId, type, pinId, data)
    this._simSetUnitPinData(unitId, type, pinId, data, propagate)
  }

  private _specSetUnitPinData(
    unitId: string,
    type: IO,
    pinId: string,
    data: any
  ) {
    const { specs, classes } = this.__system

    const unit = this.getUnit(unitId)

    const unitSpec = this.getUnitSpec(unitId)

    const currentData = unitSpec?.inputs?.[type]?.[pinId]?.data as DataRef

    if (currentData !== undefined) {
      const dataRef = evaluateDataValue(data, specs, {})

      for (const path of dataRef.ref ?? []) {
        let bundle = deepGet(dataRef.data, path) as UnitBundleSpec

        bundle = unitBundleSpec(
          bundle.unit,
          weakMerge(specs, bundle.specs ?? {})
        )

        for (const specId in bundle.specs ?? {}) {
          this.__system.unregisterUnit(specId)
        }
      }
    }

    if (
      type === 'input' &&
      unit.hasInputNamed(pinId) &&
      unit.isPinConstant(type, pinId)
    ) {
      if (data instanceof Unit) {
        ;[data] = cloneUnitClass(data)
      }

      if (data instanceof Function) {
        let bundle = (data as UnitBundle).__bundle

        bundle = unitBundleSpec(
          bundle.unit,
          weakMerge(specs, bundle.specs ?? {})
        )

        this._registerUnitDataSpecs(bundle)
      }

      const dataRef = evaluateData(data, specs, classes)

      setUnitPinData(
        {
          unitId,
          type,
          pinId,
          data: dataRef,
        },
        this._spec,
        specs,
        classes
      )
    }
  }

  private _simSetUnitPinData(
    unitId: string,
    type: IO,
    pinId: string,
    data: any,
    propagate: boolean
  ) {
    const unit = this.getUnit(unitId)

    unit.setPinData(type, pinId, data, propagate)
  }

  public setUnitInputData(unitId: string, pinId: string, data: any): void {
    const unit = this.getUnit(unitId)
    unit.setPinData('input', pinId, data)
  }

  public setUnitOutputData(unitId: string, pinId: string, data: any): void {
    const unit = this.getUnit(unitId)
    unit.setPinData('output', pinId, data)
  }

  public setMetadata(
    path: string[],
    data: any,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._setMetadata(path, data)

    this.edit('set_metadata', path, data, [], id)
  }

  private _setMetadata(path: string[], data: any): void {
    if (path.length === 0) {
      this._spec.metadata = data

      return
    }

    this._spec.metadata = this._spec.metadata ?? {}

    deepSet_(this._spec.metadata, path, data)
  }

  public setUnitMetadata(
    unitId: string,
    path: string[],
    data: any,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._setUnitMetadata(unitId, path, data)

    this.edit('set_unit_metadata', unitId, path, data, [], id)
  }

  private _setUnitMetadata(
    unitId: string,
    path: string[],
    data: any,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    deepSet_(this._spec, ['units', unitId, 'metadata', ...path], data)
  }

  public setUnitPinMetadata(
    unitId: string,
    type: IO,
    pinId: string,
    path: string[],
    data: any,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._setUnitPinMetadata(unitId, type, pinId, path, data)

    this.edit('set_unit_pin_metadata', path, data, [], id)
  }

  private _setUnitPinMetadata(
    unitId: string,
    type: IO,
    pinId: string,
    path: string[],
    data: any
  ): void {
    deepSet_(
      this._spec,
      ['units', unitId, type, pinId, 'metadata', ...path],
      data
    )
  }

  public setPinMetadata(
    type: IO,
    pinId: string,
    path: string[],
    data: any,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._setPinMetadata(type, pinId, path, data)

    this.edit('set_pin_metadata', type, pinId, path, data, [], id)
  }

  private _setPinMetadata(
    type: IO,
    pinId: string,
    path: string[],
    data: any
  ): void {
    deepSet_(this._spec, [`${type}s`, pinId, 'metadata', ...path], data)
  }

  public getSubComponentsParentMap(
    sub_component_ids: string[]
  ): Dict<string | null> {
    const parentMap: Dict<string> = {}

    for (const sub_component_id of sub_component_ids) {
      const parentId = this._getSubComponentParentId(sub_component_id)

      parentMap[sub_component_id] = parentId
    }

    return parentMap
  }

  public getSubComponentsSlotMap(
    sub_component_ids: string[]
  ): Dict<string | null> {
    const slotMap: Dict<string> = {}

    for (const sub_component_id of sub_component_ids) {
      const slotName = this._getSubComponentSlotName(sub_component_id)

      slotMap[sub_component_id] = slotName
    }

    return slotMap
  }

  public moveSubComponentRoot(
    subComponentId: string | null,
    children: string[],
    slotMap: Dict<string> = {},
    index: number = 0,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    // console.log('moveSubComponentRoot', subComponentId, children, slotMap, index)

    const prevParentMap = this.getSubComponentsParentMap(children)
    const prevSlotMap = this.getSubComponentsSlotMap(children)

    this._moveSubComponentRoot(
      subComponentId,
      children,
      slotMap,
      index,
      fork,
      bubble
    )

    emit &&
      this.edit(
        'move_sub_component_root',
        {
          parentId: subComponentId,
          prevParentMap,
          children,
          index,
          slotMap,
          prevSlotMap,
        },
        [],
        id
      )
  }

  private _moveSubComponentRoot(
    subComponentId: string | null,
    children: string[],
    slotMap: Dict<string> = {},
    index: number = 0,
    emit: boolean,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    // console.log('moveSubComponentRoot', subComponentId, children, slotMap, index)

    fork && this._fork(undefined, true, bubble)

    for (let i = 0; i < children.length; i++) {
      const childId = children[i]

      const slotName = slotMap[childId] || 'default'

      this._moveSubComponent(
        subComponentId,
        childId,
        index + i,
        slotName,
        emit,
        fork,
        bubble
      )
    }
  }

  private _specRemoveRoot(subComponentId: string): void {
    removeRoot({ childId: subComponentId }, this._spec.component)
  }

  private _simRemoveRoot(subComponentId: string, emit: boolean): void {
    const subComponent = this.getUnit(subComponentId) as Component_

    if (this._root.includes(subComponent)) {
      this.unregisterRoot(subComponent, subComponentId, emit)
    }
  }

  public moveSubgraphInto(
    ...[
      graphId,
      specId,
      selection,
      map,
      moves,
      emit = true,
      fork = true,
      bubble = true,
      id = '',
    ]: G_MoveSubgraphIntoArgs
  ): void {
    this._moveSubgraphInto(
      graphId,
      specId,
      selection,
      map,
      moves,
      fork,
      bubble,
      id
    )

    emit && this.edit('move_subgraph_into', graphId, moves, map, [], id)
  }

  private _moveSubgraphInto(
    graphId: string,
    spec: GraphSpec,
    selection: GraphSelection,
    map: MoveMapping,
    moves: Moves,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    const graph = this.getUnit(graphId) as Graph

    fork && graph.fork(spec.id, true, bubble, id)

    moveSubgraph(this, graph, map, moves, false, id)
  }

  public getUnitMergesSpec(unitId: string): GraphMergesSpec {
    return findUnitMerges(this._spec, unitId)
  }

  public getPinMergeId(unitId: string, type: IO, pinId: string): string | null {
    const mergeId = deepGetOrDefault(
      this._pinToMerge,
      [unitId, type, pinId],
      null
    )

    return mergeId
  }

  public getUnitPlugsSpec(unitId: string): GraphUnitPlugs {
    return findUnitPlugs(this._spec, unitId)
  }

  private _isUnitComponent(unitId: string): boolean {
    const unit = this.getUnit(unitId)

    const isComponent = unit.isElement()

    return isComponent
  }

  public moveSubgraphOutOf(
    ...[
      graphId,
      spec,
      selection,
      map,
      moves,
      emit = true,
      fork = true,
      bubble = true,
      id = '',
    ]: G_MoveSubgraphIntoArgs
  ): void {
    // console.log(
    //   'Graph',
    //   'moveSubgraphOutOf',
    //   graphId,
    //   spec,
    //   selection,
    //   moves,
    //   map
    // )

    this._moveSubgraphOutOf(graphId, spec, selection, map, moves, fork, bubble)

    emit && this.edit('move_subgraph_out_of', graphId, moves, map, [], id)
  }

  private _moveSubgraphOutOf(
    graphId: string,
    spec: GraphSpec,
    selection: GraphSelection,
    map: MoveMapping,
    moves: Moves,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    // console.log(
    //   'Graph',
    //   '_moveSubgraphOutOf',
    //   graphId,
    //   specId,
    //   selection,
    //   map,
    //   moves
    // )

    const graph = this.getUnit(graphId) as Graph

    fork && graph.fork(spec.id, true, bubble, id)

    moveSubgraph(graph, this, map, moves, true, id)
  }

  public getGraphUnitBundleSpec(graphId: string): BundleSpec {
    const graph = this.getUnit(graphId) as Graph

    const graphBundle = graph.getBundleSpec()

    return graphBundle
  }

  public getGraphUnitGraphSpec(graphId: string): GraphSpec {
    const graph = this.getUnit(graphId) as Graph

    const spec = graph.getSpec()

    return spec
  }

  public getGraphUnitUnitBundleSpec(graphId: string): UnitBundleSpec {
    const unit = this.getUnit(graphId) as Graph

    const unitBundle = unit.getUnitBundleSpec({})

    return unitBundle
  }

  private _removeSubComponentFromParent(
    subComponentId: string,
    emit: boolean,
    fork: boolean,
    bubble: boolean
  ) {
    fork && this._fork(undefined, true, bubble)

    this._simRemoveSubComponentFromParent(subComponentId, emit)
    this._specRemoveSubComponentFromParent(subComponentId)
  }

  public removeRoot(
    subComponentId: string,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    fork && this._fork(undefined, true, bubble)

    this._removeRoot(subComponentId, emit)
  }

  private _removeRoot(subComponentId: string, emit: boolean): void {
    this._simRemoveRoot(subComponentId, emit)
    this._specRemoveRoot(subComponentId)
  }

  public reorderSubComponent(
    parentId: string | null,
    childId: string,
    to: number,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._reorderSubComponent(parentId, childId, to, emit, fork, bubble)

    emit &&
      this.edit('reorder_sub_component', { parentId, childId, to }, [], id)
  }

  private _reorderSubComponent(
    parentId: string | null,
    childId: string,
    to: number,
    emit: boolean,
    fork: boolean,
    bubble: boolean
  ): void {
    fork && this._fork(undefined, true, bubble)

    this._simReorderSubComponent(parentId, childId, to, emit)
    this._specReorderSubComponent(parentId, childId, to)
  }

  private _simReorderSubComponent(
    parentId: string | null,
    childId: string,
    to: number,
    emit: boolean
  ): void {
    const subComponent = this.getUnit(childId) as Component_

    if (parentId) {
      const parentComponent = this.getUnit(parentId) as Component_

      parentComponent.reorderParentRoot(subComponent, to)
    } else {
      this.reorderRoot(subComponent, to, emit)
    }
  }

  private _specReorderSubComponent(
    parentId: string | null,
    childId: string,
    to: number
  ): void {
    const subComponent = this.getUnit(childId) as Component_

    if (parentId) {
      remove(this._spec.component.subComponents[parentId].children, childId)
      insert(this._spec.component.subComponents[parentId].children, childId, to)
    } else {
      remove(this._spec.component.children, childId)
      insert(this._spec.component.children, childId, to)
    }
  }

  private _moveSubComponent(
    parentId: string | null,
    childId: string,
    to: number,
    slotName: string,
    emit: boolean,
    fork: boolean,
    bubble: boolean
  ): void {
    this._removeSubComponentFromParent(childId, emit, fork, bubble)

    if (parentId) {
      this._insertSubComponentChild(
        parentId,
        childId,
        to,
        slotName,
        emit,
        fork,
        bubble
      )
    } else {
      this._specAppendRoot(childId)

      const subComponent = this.getSubComponent(childId)

      this.registerRoot(subComponent, childId, emit)
    }
  }

  private _initSetComponent(component: GraphComponentSpec): void {
    const { slots = [], subComponents = {}, children = [] } = component

    for (const subComponentId in subComponents) {
      const subComponent = subComponents[subComponentId]

      this._initAddSubComponent(subComponentId, subComponent)
    }

    for (const childId of children) {
      const child = this.getUnit(childId) as Component_

      this.registerRoot(child, childId, false)
    }

    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i]

      const [subComponentId, slotName] = slot

      const slotName_ = i === 0 ? 'default' : `${i}`

      const subComponent = this.getUnit(subComponentId) as Component_

      super.setSlot(subComponent, subComponentId, slotName_, false)
    }
  }

  private _initAddSubComponent(
    subComponentId: string,
    subComponent: GraphSubComponentSpec
  ): void {
    const { children = [], childSlot = {} } = subComponent

    for (const childId of children) {
      const slot = childSlot[childId] || 'default'

      this._simSubComponentAppendChild(subComponentId, childId, slot)
    }
  }

  bulkEdit(
    actions: Action[],
    propagate: boolean = undefined,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ): void {
    this._bulkEdit(actions, propagate, fork, bubble, id)

    this.edit('bulk_edit', actions, [], id)
  }

  act(
    action: Action,
    fork: boolean,
    bubble: boolean,
    propagate: boolean,
    id: string = ''
  ): void {
    // console.log('act', action.type, action.data, propagate)

    const addUnit = (data: GraphAddUnitData) => {
      const { unitId, bundle, parentId, merges, plugs } = data

      this._addUnitSpec(unitId, bundle, parentId, fork, bubble, id)

      if (merges) {
        this._addUnitMerges(merges, propagate, fork, bubble, id)
      }

      if (plugs) {
        this._addUnitPlugs(unitId, plugs, propagate, fork, bubble, id)
      }
    }

    processAction(
      this,
      action,
      {
        setName: function (data: GraphSetNameData) {
          const { name } = data

          this._setName(name, fork, bubble, id)
        },
        addUnitSpec: function (data: GraphAddUnitData) {
          addUnit(data)
        },
        addUnit: function (data: GraphAddUnitData) {
          addUnit(data)
        },
        removeUnit: function (data: GraphRemoveUnitData) {
          const { unitId } = data

          const unit = this.getUnit(unitId)

          data.bundle = data.bundle ?? clone(unit.getUnitBundleSpec())

          this._removeUnit(unitId, propagate, true, fork, bubble, id)
        },
        exposePinSet: function (data: GraphExposePinSetData) {
          const { type, pinId, pinSpec, data: data_ } = data

          this._exposePinSet(
            type,
            pinId,
            pinSpec,
            data_,
            propagate,
            fork,
            bubble,
            id
          )
        },
        exposePin: function (data: GraphExposePinData) {
          const { type, pinId, subPinId, subPinSpec, pinSpec } = data

          this._exposePin(
            type,
            pinId,
            subPinId,
            subPinSpec,
            pinSpec,
            propagate,
            false
          )
        },
        coverPin: function (data: GraphCoverPinData) {
          const { type, pinId, subPinId } = data

          this._coverPin(type, pinId, subPinId, propagate, fork, bubble)
        },
        coverPinSet: function (data: GraphCoverPinSetData) {
          const { type, pinId } = data

          this._coverPinSet(type, pinId, propagate, fork, bubble)
        },
        plugPin: function (data: GraphPlugPinData) {
          const { type, pinId, subPinId, subPinSpec } = data

          this._plugPin(
            type,
            pinId,
            subPinId,
            subPinSpec,
            undefined,
            propagate,
            fork,
            bubble,
            id
          )
        },
        unplugPin: function (data: GraphUnplugPinData) {
          const { type, pinId, subPinId } = data

          this._unplugPin(type, pinId, subPinId, propagate, fork, bubble)
        },
        removeMerge: function (data: GraphRemoveMergeData) {
          const { mergeId } = data

          if (this.hasMerge(mergeId)) {
            this._removeMerge(mergeId, propagate, fork, bubble)
          }
        },
        removePinFromMerge: function (data: GraphRemovePinFromMergeData) {
          const { mergeId, unitId, type, pinId } = data

          this._removePinFromMerge(
            mergeId,
            unitId,
            type,
            pinId,
            propagate,
            fork,
            bubble,
            id
          )
        },
        addMerge: function (data: GraphAddMergeData) {
          const { mergeId, mergeSpec } = data

          this._addMerge(mergeSpec, mergeId, propagate, fork, bubble)
        },
        addPinToMerge: function (data: GraphAddPinToMergeData) {
          const { mergeId, unitId, type, pinId } = data

          this._addPinToMerge(mergeId, unitId, type, pinId, propagate)
        },
        takeUnitErr: function (data: GraphTakeUnitErrData) {
          const { unitId } = data

          this.takeUnitErr(unitId)
        },
        setPinSetId: function (data: GraphSetPinSetIdData) {
          const { type, pinId, newPinId } = data

          this._setPinSetId(type, pinId, newPinId, fork, bubble)
        },
        setPinSetFunctional: function (data: GraphSetPinSetFunctionalData) {
          const { type, pinId, functional } = data

          this._setPinSetFunctional(type, pinId, functional, fork, bubble)
        },
        setUnitPinConstant: function (data: GraphSetUnitPinConstantData) {
          const { unitId, type, pinId, constant } = data

          this._setUnitPinConstant(unitId, type, pinId, constant, fork, bubble)
        },
        setUnitPinIgnored: function (data: GraphSetUnitPinIgnoredData) {
          const { unitId, type, pinId, ignored } = data

          this._setUnitPinIgnored(unitId, type, pinId, ignored, fork, bubble)
        },
        setUnitPinData: function (_data: GraphSetUnitPinDataData) {
          const { unitId, type, pinId, data } = _data

          this._setUnitPinData(
            unitId,
            type,
            pinId,
            data,
            propagate,
            fork,
            bubble,
            id
          )
        },
        setUnitPinSetId: function (data: GraphSetUnitPinSetIdData) {
          const { unitId, type, pinId, newPinId } = data

          this._setUnitPinSetId(unitId, type, pinId, newPinId, fork, bubble)
        },
        setMergeData: function (_data: GraphSetMergeDataData) {
          const { mergeId, data } = _data

          this._setMergeData(mergeId, data)
        },
        setUnitId: function (data: GraphSetUnitIdData) {
          const { unitId, newUnitId, name, specId } = data

          this._setUnitId(unitId, newUnitId, name, specId)
        },
        removeUnitPinData: function (data: GraphRemoveUnitPinDataData) {
          const { unitId, type, pinId } = data

          this._removeUnitPinData(unitId, type, pinId, propagate, fork, bubble)
        },
        removeMergeData: function (data: GraphRemoveMergeData) {
          const { mergeId } = data

          this._removeMergeData(mergeId)
        },
        moveSubComponentRoot: function (data: GraphMoveSubComponentRootData) {
          const { parentId, children, slotMap = {}, index } = data

          this._moveSubComponentRoot(
            parentId,
            children,
            slotMap,
            index,
            true,
            fork,
            bubble,
            id
          )
        },
        reorderSubComponent: function (data: GraphReorderSubComponentData) {
          const { parentId, childId, to } = data

          this._reorderSubComponent(parentId, childId, to, true, fork, bubble)
        },
        moveSubgraphInto: function (data: GraphMoveSubGraphIntoData) {
          const { graphId, spec, selection, mapping, moves } = data

          this._moveSubgraphInto(
            graphId,
            spec,
            selection,
            mapping,
            moves,
            fork,
            bubble,
            id
          )
        },
        moveSubgraphOutOf: function (data: GraphMoveSubGraphOutOfData) {
          const { graphId, spec, selection, moves, mapping } = data

          this._moveSubgraphOutOf(
            graphId,
            spec,
            selection,
            mapping,
            moves,
            fork,
            bubble,
            id
          )
        },
        removePinData: function (data: UnitRemovePinDataData) {
          const { type, pinId } = data

          this.removePinData(type, pinId)
        },
        takeInput: function (data: UnitTakeInputData) {
          const { pinId } = data

          this.removePinData('input', pinId)
        },
        setUnitSize: function (data: GraphSetUnitSizeData) {
          const { unitId, width, height } = data

          this._setUnitSize(unitId, width, height, fork, bubble)
        },
        setSubComponentSize: function (data: GraphSetUnitSizeData) {
          const { unitId, width, height } = data

          this._setSubComponentSize(unitId, width, height, fork, bubble)
        },
        setComponentSize: function (data: GraphSetComponentSizeData) {
          const { width, height } = data

          this._setComponentSize(width, height, fork, bubble)
        },
        setPinData: function ({ type, pinId, data }) {
          this.setPinData(type, pinId, data)
        },
        bulkEdit: function (data: GraphBulkEditData) {
          const { actions } = data

          this._bulkEdit(actions, propagate, fork, bubble)
        },
        setMetadata: function (data: GraphSetMetadataData) {
          const { path_, value } = data

          this._setMetadata(path_, value)
        },
        setUnitMetadata: function (data: GraphSetUnitMetadataData) {
          const { unitId, path_, value } = data

          this._setUnitMetadata(unitId, path_, value)
        },
        setUnitPinMetadata: function (data: GraphSetUnitPinMetadataData) {
          const { unitId, type, pinId, path_, value } = data

          this._setUnitPinMetadata(unitId, type, pinId, path_, value)
        },
        setPinMetadata: function (data: GraphSetPinMetadataData) {
          const { type, pinId, path_, value } = data

          this._setPinMetadata(type, pinId, path_, value)
        },
        setSlot: function (data: ComponentSetSlotMoment['data']) {
          const { subComponentId, slotName } = data

          const subComponent = this.getSubComponent(subComponentId)

          this.setSlot(subComponent, subComponentId, slotName, false)
        },
      },
      () => {}
    )
  }

  private _bulkEdit(
    actions: Action[],
    propagate: boolean,
    fork: boolean,
    bubble: boolean,
    id: string = ''
  ): void {
    // console.log('Graph', 'bulkEdit', actions, propagate)

    actions = clone(actions)

    for (const action of actions) {
      let target: Graph = this

      const { path = [] } = action

      if (path.length) {
        target = this.getUnitByPath(path) as Graph
      }

      target.act(action, fork, bubble, propagate, id)
    }
  }

  private _setUnitSize(
    unitId: string,
    width: number,
    height: number,
    fork: boolean,
    bubble: boolean
  ) {
    fork && this._fork(undefined, true, bubble)

    this._specSetUnitSize(unitId, width, height)
  }

  private _specSetUnitSize(unitId: string, width: number, height: number) {
    setUnitSize({ unitId, width, height }, this._spec)
  }

  private _setSubComponentSize(
    unitId: string,
    width: number,
    height: number,
    fork: boolean,
    bubble: boolean
  ) {
    fork && this._fork(undefined, true, bubble)

    this._specSetSubComponentSize(unitId, width, height)
  }

  private _specSetSubComponentSize(
    unitId: string,
    width: number,
    height: number
  ) {
    setSubComponentSize({ unitId, width, height }, this._spec)
  }

  setSlotId(
    subComponentId: string,
    slotName: string,
    emit: boolean = true,
    fork: boolean = true,
    bubble: boolean = true,
    id: string = ''
  ) {
    const prevSubComponentId = this._getSlotSubComponentId(slotName)
    const prevSlotName = this._getSubComponentSlotName(subComponentId)

    this._setSlot(subComponentId, slotName, fork, bubble)

    const subComponent = this.getSubComponent(subComponentId)

    super.setSlot(subComponent, subComponentId, slotName)

    emit &&
      this.emit(
        'set_slot_id',
        subComponentId,
        slotName,
        prevSubComponentId,
        prevSlotName,
        [],
        id
      )
  }

  private _setSlot(
    subComponentId: string,
    slotName: string,
    fork: boolean,
    bubble: boolean
  ) {
    fork && this._fork(undefined, true, bubble)

    this._specSetSlot(subComponentId, slotName)
  }

  private _specSetSlot(unitId: string, slotName: string) {
    setSlotId({ subComponentId: unitId, slotName }, this._spec)
  }

  private _specRemoveSlot(slotName: string) {
    removeSlot({ slotName }, this._spec)
  }

  private _setComponentSize(
    width: number,
    height: number,
    fork: boolean,
    bubble: boolean
  ) {
    fork && this._fork(undefined, true, bubble)

    this._specSetComponentSize(width, height)
  }

  private _specSetComponentSize(width: number, height: number) {
    setComponentSize({ width, height }, this._spec)
  }
}
