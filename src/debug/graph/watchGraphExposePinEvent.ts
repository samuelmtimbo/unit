import { Graph } from '../../Class/Graph'
import { GraphExposePinData } from '../../Class/Graph/interface'
import { G_EE } from '../../types/interface/G'
import { last } from '../../util/array'
import { GraphMoment } from '../GraphMoment'

export interface GraphExposePinEventData extends GraphExposePinData {
  path: string[]
}

export interface GraphExposePinEvent
  extends GraphMoment<GraphExposePinEventData> {}

export function extractExposePinEventData(
  ...[type, pinId, subPinId, subPinSpec, path]: G_EE['expose_pin']
): GraphExposePinEvent['data'] {
  return {
    type,
    pinId,
    subPinId,
    subPinSpec,
    path,
  }
}

export function stringifyExposePinEventData(data: GraphExposePinEvent['data']) {
  return data
}

export function watchGraphExposePinEvent(
  event: 'expose_pin',
  graph: Graph,
  callback: (moment: GraphExposePinEvent) => void
): () => void {
  const listener = (...args: G_EE['expose_pin']) => {
    const data = stringifyExposePinEventData(extractExposePinEventData(...args))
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
