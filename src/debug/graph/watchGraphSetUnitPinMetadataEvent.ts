import { Graph } from '../../Class/Graph'
import { GraphSetUnitPinMetadataData } from '../../Class/Graph/interface'
import { G_EE } from '../../types/interface/G'
import { last } from '../../util/array'
import { GraphMoment } from '../GraphMoment'

export interface GraphSetUnitPinMetadataMomentData
  extends GraphSetUnitPinMetadataData {
  path: string[]
}

export interface GraphSetUnitPinMetadataMoment
  extends GraphMoment<GraphSetUnitPinMetadataMomentData> {}

export function extractSetUnitPinMetadataEventData(
  ...[unitId, type, pinId, path_, value, path]: G_EE['set_unit_pin_metadata']
): GraphSetUnitPinMetadataMoment['data'] {
  return {
    unitId,
    type,
    pinId,
    path_,
    value,
    path,
  }
}

export function stringifySetUnitPinMetadataEventData(
  data: GraphSetUnitPinMetadataMoment['data']
) {
  return data
}

export function watchGraphSetUnitPinMetadataEvent(
  event: 'set_unit_pin_metadata',
  graph: Graph,
  callback: (moment: GraphSetUnitPinMetadataMoment) => void
): () => void {
  const listener = (...args: G_EE['set_unit_pin_metadata']) => {
    const data = stringifySetUnitPinMetadataEventData(
      extractSetUnitPinMetadataEventData(...args)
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
