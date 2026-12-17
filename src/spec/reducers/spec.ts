import {
  GraphAddUnitData,
  GraphExposePinData,
  GraphExposePinSetData,
} from '../../Class/Graph/interface'
import { deepSet_ } from '../../deepSet'
import forEachValueKey from '../../system/core/object/ForEachKeyValue/f'
import { keyCount } from '../../system/core/object/KeyCount/f'
import deepMerge from '../../system/f/object/DeepMerge/f'
import { Classes, DatumSpec, GraphSubPinSpec, Specs } from '../../types'
import { GraphMergeSpec } from '../../types/GraphMergeSpec'
import { GraphMergesSpec } from '../../types/GraphMergesSpec'
import { GraphPinSpec } from '../../types/GraphPinSpec'
import { GraphSpec } from '../../types/GraphSpec'
import { GraphUnitSpec } from '../../types/GraphUnitSpec'
import { IO } from '../../types/IO'
import { forIOObjKV, io } from '../../types/IOOf'
import { forEach } from '../../util/array'
import { clone } from '../../util/clone'
import {
  deepDeepMerge,
  deepDelete,
  deepDestroy,
  deepGet,
  deepGetOrDefault,
  getObjSingleKey,
  isEmptyObject,
  mapObjVK,
} from '../../util/object'
import { evaluateDataValue } from '../evaluateDataValue'
import { getSubComponentParentId } from '../util/component'
import {
  findUnitMerges,
  findUnitPlugs,
  forEachGraphSpecPinPlug,
  forEachPinOnMerges,
  getMerge,
  getMergePinCount,
  getPinSpec,
} from '../util/spec'
import {
  insertRoot,
  insertSubComponentChild,
  removeRoot,
  removeSubComponent,
  removeSubComponentChild,
  setSubComponent,
} from './component'

export const setName = ({ name }: { name: string }, spec: GraphSpec): void => {
  deepSet_(spec, ['name'], name)
}

export const addUnit = (
  { unitId, unit }: { unitId: string; unit: GraphUnitSpec },
  spec: GraphSpec
): void => {
  deepSet_(spec, ['units', unitId], unit)
}

export const addUnitSpec = (
  { unitId, bundle }: GraphAddUnitData,
  spec: GraphSpec
): void => {
  deepSet_(spec, ['units', unitId], bundle.unit)
}

export const removeDatum = (
  { datumId }: { datumId: string },
  spec: GraphSpec
): void => {
  deepDelete(spec, ['data', datumId])
}

export const setDatum = (
  { datumId, value }: { datumId: string; value: DatumSpec },
  spec: GraphSpec
): void => {
  deepSet_(spec, ['data', datumId], value)
}

export const removeUnitExposedTypePins = (
  { id, type }: { id: string; type: IO },
  spec: GraphSpec
): void => {
  for (const pinId in spec[`${type}s`]) {
    const pin = spec[`${type}s`][pinId]

    const { plug } = pin

    for (let subPinId in plug) {
      const subPin = plug[subPinId]

      const { unitId, kind = type } = subPin

      if (unitId === id) {
        deepSet_(spec, [`${type}s`, pinId, 'plug', subPinId], {})
      }
    }
  }
}

export const removeUnitExposedPins = (
  { unitId: id }: { unitId: string },
  spec: GraphSpec
): void => {
  removeUnitExposedTypePins({ id, type: 'input' }, spec)
  removeUnitExposedTypePins({ id, type: 'output' }, spec)
}

export const removeUnitMerges = (
  { unitId }: { unitId: string },
  spec: GraphSpec
): void => {
  const { merges = {} } = clone(spec)

  const removedMergeIdSet: Set<string> = new Set()

  forEachValueKey(merges, (merge, mergeId: string) => {
    if (merge[unitId]) {
      deepDelete(spec, ['merges', mergeId, unitId])

      if (getMergePinCount(spec.merges[mergeId]) < 2) {
        deepDestroy(spec, ['merges', mergeId])

        removedMergeIdSet.add(mergeId)
      }
    }
  })

  const reasignExposedPins = (type: IO): void => {
    const pins = spec[`${type}s`] || {}

    for (const exposedPinId in pins) {
      const pinSpec = pins[exposedPinId] as GraphPinSpec

      const { plug } = pinSpec

      for (let subPinId in plug) {
        const subPin = plug[subPinId]

        const { mergeId } = subPin

        if (mergeId && removedMergeIdSet.has(mergeId)) {
          const mergeSpec = clone(merges[mergeId])

          delete mergeSpec[unitId]

          const mergePinCount = getMergePinCount(mergeSpec)

          if (mergePinCount > 1) {
            continue
          } else if (mergePinCount === 1) {
            const otherMergeUnitId = getObjSingleKey(mergeSpec)
            const otherMergeUnitType = getObjSingleKey(
              mergeSpec?.[otherMergeUnitId] ?? {}
            )
            const otherMergeUnitPinId = getObjSingleKey(
              mergeSpec?.[otherMergeUnitId]?.[otherMergeUnitType] ?? {}
            )

            deepSet_(spec, [`${type}s`, exposedPinId, 'plug', subPinId], {
              unitId: otherMergeUnitId,
              pinId: otherMergeUnitPinId,
              kind: otherMergeUnitType,
            })
          } else {
            //
          }
        }
      }
    }
  }

  reasignExposedPins('input')
  reasignExposedPins('output')
}

export const removeUnit = (
  { unitId }: { unitId: string },
  spec: GraphSpec
): void => {
  removeUnitMerges({ unitId }, spec)
  removeUnitExposedPins({ unitId }, spec)

  deepDestroy(spec, ['units', unitId])
}

export const addMerge = (
  { mergeId, mergeSpec }: { mergeId: string; mergeSpec: GraphMergeSpec },
  spec: GraphSpec
): void => {
  io((type) => {
    const pins = spec[`${type}s`] || {}

    forEachValueKey(pins, ({ plug }, pinId) => {
      forEachValueKey(plug, (subPinSpec, subPinId) => {
        if (
          subPinSpec.unitId &&
          subPinSpec.pinId &&
          deepGetOrDefault(
            mergeSpec,
            [subPinSpec.unitId, subPinSpec.kind ?? type, subPinSpec.pinId],
            null
          )
        ) {
          coverPin({ type, pinId, subPinId }, spec)
          exposePin({ type, pinId, subPinId, subPinSpec: { mergeId } }, spec)
        }
      })
    })
  })

  return deepSet_(spec, ['merges', mergeId], mergeSpec)
}

export const addPinToMerge = (
  {
    mergeId,
    unitId,
    type,
    pinId,
  }: { mergeId: string; type: IO; unitId: string; pinId: string },
  spec: GraphSpec
): void => {
  io((type_) => {
    forEachValueKey(spec[`${type_}s`], ({ plug = {} }, exposedPinId) => {
      for (const subPinId in plug) {
        const subPin = plug[subPinId]

        const { unitId: _unitId, pinId: _pinId, kind = type_ } = subPin

        if (_unitId === unitId && _pinId === pinId && kind === type) {
          unplugPin({ pinId: exposedPinId, type: kind, subPinId }, spec)
          plugPin(
            {
              type: type_,
              pinId: exposedPinId,
              subPinId,
              subPinSpec: { mergeId },
            },
            spec
          )
        }
      }
    })
  })

  return deepSet_(spec, ['merges', mergeId, unitId, type, pinId], true)
}

export const removeMerge = (
  { mergeId }: { mergeId: string },
  spec: GraphSpec
): void => {
  if (!spec.merges || !spec.merges[mergeId]) {
    return
  }

  delete spec.merges[mergeId]

  spec.inputs = mapObjVK(spec.inputs, (input: GraphPinSpec) => ({
    ...input,
    plug: mapObjVK(input.plug, (plug) => {
      return !plug.mergeId || mergeId !== plug.mergeId ? plug : {}
    }),
  }))

  if (!keyCount(spec.inputs)) {
    delete spec.inputs
  }

  spec.outputs = mapObjVK(spec.outputs, (output: GraphPinSpec) => ({
    ...output,
    plug: mapObjVK(output.plug, (plug) => {
      return !plug.mergeId || mergeId !== plug.mergeId ? plug : {}
    }),
  }))

  if (!keyCount(spec.outputs)) {
    delete spec.outputs
  }

  if (spec.metadata && spec.metadata.position && spec.metadata.position.merge) {
    delete spec.metadata.position.merge[mergeId]
  }

  if (!keyCount(spec.merges ?? {})) {
    delete spec.merges
  }
}

export const mergeMerges = (
  { a, b }: { a: string; b: string },
  spec: GraphSpec
): void => {
  const aMerge = spec.merges![a]
  const bMerge = spec.merges![b]

  deepDelete(spec, ['merges', b])
  deepSet_(spec, ['merges', a], deepMerge(aMerge, bMerge))
}

export const _removePinFromMerge = (
  {
    mergeId,
    unitId,
    type,
    pinId,
  }: { mergeId: string; type: IO; unitId: string; pinId: string },
  spec: GraphSpec
): void => {
  deepDelete(spec, ['merges', mergeId, unitId, type, pinId])

  if (
    isEmptyObject(deepGetOrDefault(spec, ['merges', mergeId, unitId, type], {}))
  ) {
    deepDelete(spec, ['merges', mergeId, unitId, type])
  }

  if (isEmptyObject(deepGetOrDefault(spec, ['merges', mergeId, unitId], {}))) {
    deepDelete(spec, ['merges', mergeId, unitId])
  }
}

export const removePinFromMerge = (
  {
    mergeId,
    unitId,
    type,
    pinId,
  }: { mergeId: string; type: IO; unitId: string; pinId: string },
  spec: GraphSpec
): void => {
  _removePinFromMerge({ mergeId, unitId, type, pinId }, spec)
}

export const coverPinSet = (
  { pinId, type }: { pinId: string; type: IO },
  spec: GraphSpec
): void => {
  const pinSpec = getPinSpec(spec, type, pinId)

  const { plug = {} } = pinSpec

  const mergesToCheck = new Set<string>()

  for (const subPinId in plug) {
    const subPinSpec = plug[subPinId]

    if (subPinSpec.mergeId) {
      mergesToCheck.add(subPinSpec.mergeId)
    }
  }

  deepDestroy(spec, [`${type}s`, pinId])

  for (const mergeId of mergesToCheck) {
    const merge = getMerge(spec, mergeId)

    if (getMergePinCount(merge) === 0) {
      removeMerge({ mergeId }, spec)
    }
  }
}

export const coverPin = (
  {
    type,
    pinId,
    subPinId,
  }: {
    type: IO
    pinId: string
    subPinId: string
  },
  spec: GraphSpec
): void => {
  deepDelete(spec, [`${type}s`, pinId, 'plug', subPinId])
}

export const exposePinSet = (
  { type, pinId, pinSpec }: GraphExposePinSetData,
  spec: GraphSpec
): void => {
  return deepSet_(spec, [`${type}s`, pinId], pinSpec)
}

export const setUnitId = (
  { unitId, newUnitId }: { unitId: string; newUnitId: string },
  spec: GraphSpec
): void => {
  const unit = spec.units[unitId]
  const subComponent = deepGetOrDefault(
    spec,
    ['component', 'subComponents', unitId],
    undefined
  )
  const parentId =
    (subComponent && getSubComponentParentId(spec, unitId)) || null

  const specClone = clone(spec)

  const unitPlugs = findUnitPlugs(specClone, unitId)
  const unitMerges = findUnitMerges(specClone, unitId)

  removeUnit({ unitId }, spec)
  addUnit({ unitId: newUnitId, unit }, spec)

  if (subComponent) {
    removeSubComponent({ unitId }, spec.component)
    setSubComponent({ unitId: newUnitId, subComponent }, spec.component)

    if (parentId) {
      const at = spec.component.subComponents[parentId].children.indexOf(unitId)
      const slotName =
        spec.component.subComponents?.[parentId]?.childSlot?.[unitId] ??
        'default'

      removeSubComponentChild(
        { parentId: parentId, childId: unitId },
        spec.component
      )
      insertSubComponentChild(
        { parentId, childId: newUnitId, slotName, at },
        spec.component
      )
    } else {
      const at = spec.component.children.indexOf(unitId)

      removeRoot({ childId: unitId }, spec.component)
      insertRoot({ childId: newUnitId, at }, spec.component)
    }
  }

  for (const mergeId in unitMerges) {
    const mergeSpec = unitMerges[mergeId]

    for (const _unitId in mergeSpec) {
      if (_unitId === unitId) {
        mergeSpec[newUnitId] = mergeSpec[_unitId]

        delete mergeSpec[_unitId]
      }
    }

    addMerge({ mergeId, mergeSpec }, spec)
  }

  forIOObjKV(unitPlugs, (type, pinId, plugs) => {
    forEach(plugs, ({ type: _type, pinId: _pinId, subPinId: _subPinId }) => {
      const subPinSpec = deepGet(specClone, [
        `${_type ?? type}s`,
        _pinId,
        'plug',
        _subPinId,
      ])

      if (subPinSpec.unitId === unitId) {
        subPinSpec.unitId = newUnitId
      }

      deepSet_(
        spec,
        [`${_type ?? type}s`, _pinId, 'plug', _subPinId],
        subPinSpec
      )
    })
  })
}

export const exposePin = (
  { pinId, type, subPinId, subPinSpec, pinSpec }: GraphExposePinData,
  spec: GraphSpec
): void => {
  return deepSet_(spec, [`${type}s`, pinId, 'plug', subPinId], subPinSpec)
}

export const plugPin = (
  {
    type,
    pinId,
    subPinId,
    subPinSpec,
  }: {
    type: IO
    pinId: string
    subPinId: string
    subPinSpec: GraphSubPinSpec
  },
  spec: GraphSpec
): void => {
  return deepSet_(spec, [`${type}s`, pinId, 'plug', subPinId], subPinSpec)
}

export const unplugInput = (
  {
    pinId,
    subPinId,
  }: {
    pinId: string
    subPinId: string
  },
  spec: GraphSpec
): void => {
  return unplugPin({ type: 'input', pinId, subPinId }, spec)
}

export const unplugOutput = (
  {
    pinId,
    subPinId,
  }: {
    pinId: string
    subPinId: string
  },
  spec: GraphSpec
): void => {
  return unplugPin({ type: 'output', pinId, subPinId }, spec)
}

export const unplugPin = (
  {
    type,
    pinId,
    subPinId,
  }: {
    type: IO
    pinId: string
    subPinId: string
  },
  spec: GraphSpec
): void => {
  return deepSet_(spec, [`${type}s`, pinId, 'plug', subPinId], {})
}

export const coverInputSet = (
  { pinId }: { pinId: string },
  spec: GraphSpec
): void => coverPinSet({ pinId, type: 'input' }, spec)

export const coverInput = (
  {
    pinId,
    subPinId,
  }: {
    pinId: string
    subPinId: string
  },
  spec: GraphSpec
): void => {
  return coverPin({ pinId, type: 'input', subPinId }, spec)
}

export const exposeOutputSet = (
  { pinId, output }: { pinId: string; output: GraphPinSpec },
  spec: GraphSpec
): void => exposePinSet({ pinId, pinSpec: output, type: 'output' }, spec)

export const exposeOutput = (
  {
    pinId,
    subPinId,
    output,
  }: { pinId: string; subPinId: string; output: GraphSubPinSpec },
  spec: GraphSpec
): void => {
  return exposePin(
    { pinId, subPinId, subPinSpec: output, type: 'output' },
    spec
  )
}

export const coverOutputSet = (
  { pinId }: { pinId: string },
  spec: GraphSpec
): void => coverPinSet({ pinId, type: 'output' }, spec)

export const coverOutput = (
  {
    pinId,
    subPinId,
  }: {
    pinId: string
    subPinId: string
  },
  spec: GraphSpec
): void => {
  return coverPin({ pinId, type: 'output', subPinId }, spec)
}

export const setPinSetId = (
  { type, pinId, newPinId }: { type: IO; pinId: string; newPinId: string },
  spec: GraphSpec
): void => {
  const pinSpec = deepGet(spec, [`${type}s`, pinId])

  deepDelete(spec, [`${type}s`, pinId])
  deepSet_(spec, [`${type}s`, newPinId], pinSpec)
}

export const setPinSetFunctional = (
  { type, pinId, functional }: { type: IO; pinId: string; functional: boolean },
  spec: GraphSpec
): void => {
  return deepSet_(spec, [`${type}s`, pinId, 'functional'], functional)
}

export const setPinSetDataType = (
  { type, pinId, dataType }: { type: IO; pinId: string; dataType: string },
  spec: GraphSpec
): void => {
  return deepSet_(spec, [`${type}s`, pinId, 'type'], dataType)
}

export const setPinSetRef = (
  { type, pinId, ref }: { type: IO; pinId: string; ref: boolean },
  spec: GraphSpec
): void => {
  return deepSet_(spec, [`${type}s`, pinId, 'ref'], ref)
}

export const setUnitInput = (
  { id, name, data }: { id: string; name: string; data: string },
  spec: GraphSpec
): void => {
  return deepSet_(spec, ['units', id, 'input', name], data)
}

export const setUnitOutput = (
  { id, name, data }: { id: string; name: string; data: string },
  spec: GraphSpec
): void => {
  return deepSet_(spec, ['units', id, 'output', name], data)
}

export const setUnitPinData = (
  {
    unitId,
    type,
    pinId,
    data,
  }: { unitId: string; type: IO; pinId: string; data: any },
  spec: GraphSpec,
  specs: Specs,
  classes: Classes
): void => {
  const dataRef = evaluateDataValue(data, specs, classes)

  return deepSet_(spec, ['units', unitId, type, pinId, 'data'], dataRef)
}

export const setUnitPinConstant = (
  {
    unitId,
    type,
    pinId,
    constant,
  }: { unitId: string; type: IO; pinId: string; constant: boolean },
  spec: GraphSpec
): void => {
  return deepSet_(spec, ['units', unitId, type, pinId, 'constant'], constant)
}

export const setPinSetDefaultIgnored = (
  {
    type,
    pinId,
    defaultIgnored,
  }: {
    type: IO
    pinId: string
    defaultIgnored: boolean
  },
  spec: GraphSpec
) => {
  deepSet_(spec, [`${type}s`, pinId, 'defaultIgnored'], defaultIgnored)
}

export const setUnitPinIgnored = (
  {
    unitId,
    type,
    pinId,
    ignored,
  }: {
    unitId: string
    type: IO
    pinId: string
    ignored: boolean
  },
  spec: GraphSpec
) => {
  if (ignored) {
    forEachPinOnMerges(spec.merges ?? {}, (mergeId, _unitId, _type, _pinId) => {
      if (_unitId === unitId && _type === type && _pinId === pinId) {
        removePinFromMerge({ mergeId, unitId, type, pinId }, spec)
      }
    })

    if (type === 'input') {
      forEachValueKey(spec.inputs ?? {}, ({ plug }, _pinId) => {
        forEachValueKey(plug, (input, subPinId) => {
          if (input.unitId === unitId && input.pinId === pinId) {
            unplugInput({ pinId: _pinId, subPinId }, spec)
          }
        })
      })
    }

    if (type === 'output') {
      forEachValueKey(spec.outputs ?? {}, ({ plug }, _pinId) => {
        forEachValueKey(plug, (output, subPinId) => {
          if (output.unitId === unitId && output.pinId === pinId) {
            unplugOutput({ pinId: _pinId, subPinId }, spec)
          }
        })
      })
    }
  }

  deepSet_(spec, ['units', unitId, type, pinId, 'ignored'], ignored)

  return spec
}

export const setUnitOutputIgnored = (
  {
    unitId,
    pinId,
    ignored,
  }: { unitId: string; pinId: string; ignored: boolean },
  spec: GraphSpec
): void => {
  setUnitPinIgnored({ unitId, type: 'output', pinId, ignored }, spec)
}

export const setUnitInputIgnored = (
  {
    unitId,
    pinId,
    ignored,
  }: { unitId: string; pinId: string; ignored: boolean },
  spec: GraphSpec
): void => {
  setUnitPinIgnored({ unitId, type: 'input', pinId, ignored }, spec)
}

export const removeUnitPinData = (
  { unitId, type, pinId }: { unitId: string; type: IO; pinId: string },
  spec: GraphSpec
): void => {
  deepDelete(spec, ['units', unitId, type, pinId, 'data'])
}

export const setMetadata = (
  { path, value }: { path: string[]; value: any },
  spec: GraphSpec
): void => {
  deepSet_(spec, path, value)
}

export const setUnitMetadata = (
  { id, path, value }: { id: string; path: string[]; value: any },
  spec: GraphSpec
): void => {
  deepSet_(spec, ['units', id, 'metadata', ...path], value)
}

export const setUnitSize = (
  { unitId, width, height }: { unitId: string; width: number; height: number },
  spec: GraphSpec
): void => {
  deepDeepMerge(spec, ['units', unitId, 'metadata', 'component'], {
    width,
    height,
  })
}

export const setComponentSize = (
  { width, height }: { width: number; height: number },
  spec: GraphSpec
): void => {
  deepDeepMerge(spec, ['component'], {
    defaultWidth: width,
    defaultHeight: height,
  })
}

export const setSubComponentSize = (
  { unitId, width, height }: { unitId: string; width: number; height: number },
  spec: GraphSpec
): void => {
  deepDeepMerge(spec, ['component', 'subComponents', unitId], {
    width,
    height,
  })
}

export const setSlotId = (
  { subComponentId, slotName }: { subComponentId: string; slotName: string },
  spec: GraphSpec
): void => {
  const slots = spec.component?.slots ?? []

  let i: number = slots.findIndex(([subComponentId_, slotName_]) => {
    return slotName_ === slotName
  })

  if (slotName === 'default' || slotName === '0') {
    i = 0
  }

  if (i === -1) {
    i = slots.length
  }

  slots.splice(i, 1, [subComponentId, slotName])

  deepDeepMerge(spec, ['component'], { slots })
}

export const removeSlot = (
  { slotName }: { slotName: string },
  spec: GraphSpec
): void => {
  const slots = spec.component?.slots ?? []

  let i: number

  if (slotName === 'default' || slotName === '0') {
    i = 0
  }

  i =
    slots.findIndex(([subComponentId_, slotName_]) => {
      return slotName_ === slotName
    }) ?? slots.length

  slots.splice(i, 1)

  deepDeepMerge(spec, ['component', 'slots'], slots)
}

export const renameUnitPin = (
  {
    unitId,
    type,
    pinId,
    newPinId,
  }: { unitId: string; type: IO; pinId: string; newPinId: string },
  spec: GraphSpec
) => {
  const { units = {}, merges = {} } = spec

  const unit = units[unitId]

  const pin = unit[type]?.[pinId]

  if (pin) {
    delete unit[type]?.[pinId]

    deepSet_(unit, [type, newPinId], pin)
  }

  forEachPinOnMerges(clone(merges), (mergeId, _unitId, _type, _pinId) => {
    if (_unitId === unitId && _type === type && _pinId === pinId) {
      deepDelete(spec, ['merges', mergeId, unitId, type, pinId])
      deepSet_(spec, ['merges', mergeId, unitId, type, newPinId], true)
    }
  })

  forEachGraphSpecPinPlug(
    clone(spec),
    (type_, pinId_, pinSpec, subPinId, subPinSpec) => {
      if (
        subPinSpec.unitId === unitId &&
        subPinSpec.pinId === pinId &&
        (subPinSpec.kind ?? type_) === type
      ) {
        deepSet_(
          spec,
          [`${type_}s`, pinId_, 'plug', subPinId, 'pinId'],
          newPinId
        )
      }
    }
  )
}

export const renameUnitInMerges = (
  unitId: string,
  unitMerges: GraphMergesSpec,
  newUnitId: string
): void => {
  forEachValueKey(clone(unitMerges), (merge, mergeId) => {
    forEachValueKey(merge, (pins, mergeUnitId) => {
      if (unitId === mergeUnitId) {
        delete unitMerges[mergeId][unitId]

        unitMerges[mergeId][newUnitId] = pins
      }
    })
  })
}
