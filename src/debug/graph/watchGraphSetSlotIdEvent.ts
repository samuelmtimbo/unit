import { Graph } from '../../Class/Graph'
import { GraphSetSlotIdData } from '../../Class/Graph/interface'
import { G_EE } from '../../types/interface/G'
import { last } from '../../util/array'
import { GraphMoment } from '../GraphMoment'

export interface GraphSetSlotIdMomentData extends GraphSetSlotIdData {}

export interface GraphSetSlotIdMoment
  extends GraphMoment<GraphSetSlotIdMomentData> {}

export function extractSetSlotIdEventData(
  ...[
    subComponentId,
    slotName,
    prevSubComponentId,
    prevSlotName,
    path,
  ]: G_EE['set_slot_id']
): GraphSetSlotIdMoment['data'] {
  return {
    subComponentId,
    slotName,
    prevSubComponentId,
    prevSlotName,
    path,
  }
}

export function stringifySetSlotIdEventData(
  data: GraphSetSlotIdMoment['data']
) {
  return data
}

export function watchGraphSetSlotIdEvent(
  event: 'set_slot_id',
  graph: Graph,
  callback: (moment: GraphSetSlotIdMoment) => void
): () => void {
  const listener = (...args: G_EE['set_slot_id']) => {
    const data = stringifySetSlotIdEventData(extractSetSlotIdEventData(...args))
    const id = last(args) as string

    callback({
      type: 'graph',
      id,
      event,
      data,
    })
  }

  graph.prependListener(event, listener)

  return () => {
    graph.removeListener(event, listener)
  }
}
