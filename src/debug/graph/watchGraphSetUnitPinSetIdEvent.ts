import { Graph } from '../../Class/Graph'
import { GraphSetUnitPinSetIdData } from '../../Class/Graph/interface'
import { G_EE } from '../../types/interface/G'
import { last } from '../../util/array'
import { GraphMoment } from '../GraphMoment'

export interface GraphSetUnitPinSetIdMomentData
  extends GraphSetUnitPinSetIdData {}

export interface GraphSetUnitPinSetIdMoment
  extends GraphMoment<GraphSetUnitPinSetIdMomentData> {}

export function extractSetUnitPinSetIdEventData(
  ...[unitId, type, pinId, newPinId, path]: G_EE['set_unit_pin_set_id']
): GraphSetUnitPinSetIdMoment['data'] {
  return {
    unitId,
    type,
    pinId,
    newPinId,
    path,
  }
}

export function stringifySetUnitPinSetIdEventData(
  data: GraphSetUnitPinSetIdMoment['data']
) {
  return data
}

export function watchGraphSetUnitPinSetId(
  event: 'set_unit_pin_set_id',
  graph: Graph,
  callback: (moment: GraphSetUnitPinSetIdMoment) => void
): () => void {
  const listener = (...args: G_EE['set_unit_pin_set_id']) => {
    const data = stringifySetUnitPinSetIdEventData(
      extractSetUnitPinSetIdEventData(...args)
    )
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
