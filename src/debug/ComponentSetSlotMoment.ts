import { ComponentMoment } from './ComponentMoment'

export interface ComponentSetSlotMoment
  extends ComponentMoment<{
    subComponentId: string
    slotName: string
    path: string[]
  }> {}
