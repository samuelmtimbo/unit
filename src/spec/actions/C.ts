import {
  GraphMoveSubComponentRootData,
  GraphReorderSubComponentData,
} from '../../Class/Graph/interface'
import { Dict } from '../../types/Dict'

export const MOVE_SUB_COMPONENT_ROOT = 'moveSubComponentRoot'
export const REORDER_SUB_COMPONENT = 'reorderSubComponent'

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
