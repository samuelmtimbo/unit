import { Graph } from '../../Class/Graph'
import { GraphAddPinToMergeData } from '../../Class/Graph/interface'
import { G_EE } from '../../types/interface/G'
import { last } from '../../util/array'
import { GraphMoment } from '../GraphMoment'

export interface GraphAddPinToMergeMomentData extends GraphAddPinToMergeData {
  path: string[]
}

export interface GraphAddPinToMergeMoment
  extends GraphMoment<GraphAddPinToMergeMomentData> {}

export function extractAddPinToMergeEventData(
  ...[mergeId, unitId, type, pinId, path]: G_EE['add_pin_to_merge']
): GraphAddPinToMergeMoment['data'] {
  return {
    mergeId,
    unitId,
    type,
    pinId,
    path,
  }
}

export function stringifyAddPinToMergeEventData(
  data: GraphAddPinToMergeMoment['data']
): any {
  return data
}

export function watchGraphAddPinToMergeEvent(
  event: 'add_pin_to_merge',
  graph: Graph,
  callback: (moment: GraphAddPinToMergeMoment) => void
): () => void {
  const listener = (...args: G_EE['add_pin_to_merge']) => {
    const data = stringifyAddPinToMergeEventData(
      extractAddPinToMergeEventData(...args)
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
