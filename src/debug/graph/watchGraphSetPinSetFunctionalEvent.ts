import { Graph } from '../../Class/Graph'
import { GraphSetPinSetFunctionalData } from '../../Class/Graph/interface'
import { G_EE } from '../../types/interface/G'
import { last } from '../../util/array'
import { GraphMoment } from '../GraphMoment'

export interface GraphSetPinSetFunctionalMomentData
  extends GraphSetPinSetFunctionalData {}

export interface GraphSetPinSetFunctionalMoment
  extends GraphMoment<GraphSetPinSetFunctionalMomentData> {}

export function extractSetPinSetFunctionalEventData(
  ...[type, pinId, functional, path]: G_EE['set_pin_set_functional']
): GraphSetPinSetFunctionalMoment['data'] {
  return {
    type,
    pinId,
    functional,
    path,
  }
}

export function stringifySetPinSetFunctionalEventData(
  data: GraphSetPinSetFunctionalMoment['data']
) {
  return data
}

export function watchGraphSetUnitPinFunctional(
  event: 'set_pin_set_functional',
  graph: Graph,
  callback: (moment: GraphSetPinSetFunctionalMoment) => void
): () => void {
  const listener = (...args: G_EE['set_pin_set_functional']) => {
    const data = stringifySetPinSetFunctionalEventData(
      extractSetPinSetFunctionalEventData(...args)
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
