import {
  GraphMoveSubComponentRootData,
  GraphReorderSubComponentData,
} from '../../Class/Graph/interface'
import { ComponentSetSlotMoment } from '../../debug/ComponentSetSlotMoment'
import { Dict } from '../../types/Dict'

export const MOVE_SUB_COMPONENT_ROOT = 'moveSubComponentRoot'
export const REORDER_SUB_COMPONENT = 'reorderSubComponent'
export const SET_SLOT = 'setSlot'

export const wrapMoveSubComponentRootAction = (
  data: GraphMoveSubComponentRootData
) => {
  return {
    type: MOVE_SUB_COMPONENT_ROOT,
    data,
  }
}

export const makeMoveSubComponentRootAction = (
  parentId: string | null,
  prevParentIdMap: Dict<string | null>,
  children: string[],
  index: number,
  slotMap: Dict<string>,
  prevSlotMap: Dict<string>
) => {
  return wrapMoveSubComponentRootAction({
    parentId,
    prevParentIdMap,
    children,
    index,
    slotMap,
    prevSlotMap,
  })
}

export const wrapReorderSubComponentAction = (
  data: GraphReorderSubComponentData
) => {
  return {
    type: REORDER_SUB_COMPONENT,
    data,
  }
}

export const makeReorderSubComponentAction = (
  parentId: string | null,
  childId: string,
  from: number,
  to: number
) => {
  return wrapReorderSubComponentAction({ parentId, childId, from, to })
}

export const wrapSetSlotAction = (data: ComponentSetSlotMoment['data']) => {
  return {
    type: SET_SLOT,
    data,
  }
}

export const makeSetSlotAction = (
  subComponentId: string | null,
  slotName: string,
  path: string[]
) => {
  return wrapSetSlotAction({ subComponentId, slotName, path })
}
