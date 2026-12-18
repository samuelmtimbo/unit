import { Graph } from '../../Class/Graph'
import { Action } from '../../types/Action'
import { stringifyBulkEditActions } from '../../types/interface/async/AsyncG'
import { G_EE } from '../../types/interface/G'
import { last } from '../../util/array'
import { GraphMoment } from '../GraphMoment'

export interface GraphBulkEditMomentData {
  actions: Action[]
  path: string[]
}

export interface GraphBulkEditMoment
  extends GraphMoment<GraphBulkEditMomentData> {}

export function extractBulkEditEventData(
  ...[actions, path]: G_EE['bulk_edit']
): GraphBulkEditMoment['data'] {
  return {
    actions,
    path,
  }
}

export function stringifyBulkEditEventData({
  path,
  actions,
}: GraphBulkEditMoment['data']) {
  actions = stringifyBulkEditActions(actions)

  return {
    actions,
    path,
  }
}

export function watchGraphBulkEditEvent(
  event: 'bulk_edit',
  graph: Graph,
  callback: (moment: GraphBulkEditMoment) => void
): () => void {
  const listener = (...args: G_EE['bulk_edit']) => {
    const data = stringifyBulkEditEventData(extractBulkEditEventData(...args))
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
