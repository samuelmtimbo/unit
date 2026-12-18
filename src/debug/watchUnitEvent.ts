import { Element_ } from '../Class/Element'
import { Graph } from '../Class/Graph'
import { Stateful } from '../Class/Stateful'
import { Unit } from '../Class/Unit'
import { stringify } from '../spec/stringify'
import { C_EE } from '../types/interface/C'
import { Component_ } from '../types/interface/Component'
import { EE } from '../types/interface/EE'
import { UnitBundleSpec } from '../types/UnitBundleSpec'
import { ComponentAppendChildMoment } from './ComponentAppendChildMoment'
import { ComponentAppendChildrenMoment } from './ComponentAppendChildrenMoment'
import { ComponentRemoveChildMoment } from './ComponentRemoveChildAtMoment'
import { ComponentSetSlotMoment } from './ComponentSetSlotMoment'
import { UnitMoment } from './UnitMoment'
import { UnitRenamePinMoment } from './UnitRenamePinMoment'

export function watchUnitEvent(
  event:
    | 'destroy'
    | 'reset'
    | 'listen'
    | 'unlisten'
    | 'register'
    | 'unregister'
    | 'play'
    | 'pause'
    | 'restore',
  unit: Unit,
  callback: (moment: UnitMoment) => void
): () => void {
  const listener = (data) => {
    callback({
      type: 'unit',
      id: '',
      event,
      data,
    } as UnitMoment)
  }
  unit.addListener(event, listener)
  return () => {
    unit.removeListener(event, listener)
  }
}

export function watchUnitRenamePinEvent(
  event: 'rename_input' | 'rename_output',
  unit: Unit,
  callback: (moment: UnitRenamePinMoment) => void
): () => void {
  const listener = (name: string, newName: string) => {
    callback({
      id: '',
      event,
      data: {
        name,
        newName,
      },
    })
  }
  unit.addListener(event, listener)
  return () => {
    unit.removeListener(event, listener)
  }
}

export function watchStatefulSetEvent(
  event: 'set',
  unit: Stateful,
  callback: (moment: UnitMoment) => void
): () => void {
  const listener = (name, data, id) => {
    data = data !== undefined ? stringify(data) : data

    callback({
      type: 'unit',
      id,
      event,
      data: { name, data },
    })
  }

  unit.addListener(event, listener)

  return () => {
    unit.removeListener(event, listener)
  }
}

export function watchElementCallEvent(
  event: 'call',
  unit: Element_,
  callback: (moment) => void
): () => void {
  const listener = (data) => {
    callback({
      type: 'unit',
      event,
      data,
    })
  }
  unit.addListener(event, listener)
  return () => {
    unit.removeListener(event, listener)
  }
}

export function watchComponentAppendEvent(
  event: 'append_child',
  unit: EE<{ append_child: C_EE['append_child'] }>,
  callback: (moment: ComponentAppendChildMoment) => void
): () => void {
  const listener = (
    {
      bundle,
      child,
      _,
    }: {
      bundle: UnitBundleSpec
      _: Component_
      child: Component_
      path: string[]
    },
    path = []
  ) => {
    if (path.length > 0) {
      return
    }

    callback({
      type: 'component',
      id: '',
      event,
      data: { bundle },
    })
  }
  unit.addListener(event, listener)
  return () => {
    unit.removeListener(event, listener)
  }
}

export function watchComponentAppendChildrenEvent(
  event: 'append_children',
  unit: EE<{ append_children: C_EE['append_children'] }>,
  callback: (moment: ComponentAppendChildrenMoment) => void
): () => void {
  const listener = (
    {
      bundles,
    }: {
      bundles: UnitBundleSpec[]
    },
    path = []
  ) => {
    if (path.length > 0) {
      return
    }

    callback({
      type: 'component',
      id: '',
      event,
      data: { bundles },
    })
  }
  unit.addListener(event, listener)
  return () => {
    unit.removeListener(event, listener)
  }
}

export function watchComponentRemoveChildEvent(
  event: 'remove_child_at',
  unit: Graph | Element_,
  callback: (moment: ComponentRemoveChildMoment) => void
): () => void {
  const listener = ({ at }: { at: number }, path: string[] = []) => {
    if (path.length > 0) {
      return
    }

    callback({
      type: 'component',
      id: '',
      event,
      data: { at },
    })
  }

  // @ts-ignore
  unit.addListener(event, listener)

  return () => {
    // @ts-ignore
    unit.removeListener(event, listener)
  }
}

export function watchComponentSetSlotEvent(
  event: 'set_slot',
  unit: Graph | Element_,
  callback: (moment: ComponentSetSlotMoment) => void
): () => void {
  const listener = (
    { subComponentId, slotName }: { subComponentId: string; slotName: string },
    path: string[] = []
  ) => {
    if (path.length > 0) {
      return
    }

    callback({
      type: 'component',
      id: '',
      event,
      data: { subComponentId, slotName },
    })
  }

  // @ts-ignore
  unit.addListener(event, listener)

  return () => {
    // @ts-ignore
    unit.removeListener(event, listener)
  }
}
