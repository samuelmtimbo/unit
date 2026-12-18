import { Graph } from '../../Class/Graph'
import { GraphMoveSubGraphIntoData } from '../../Class/Graph/interface'
import { G_EE } from '../../types/interface/G'
import { last } from '../../util/array'
import { GraphMoment } from '../GraphMoment'

export interface GraphMoveSubgraphIntoMomentData
  extends GraphMoveSubGraphIntoData {}

export interface GraphMoveSubgraphIntoMoment
  extends GraphMoment<GraphMoveSubgraphIntoMomentData> {}

export function extractMoveSubgraphIntoEventData(
  ...[
    graphId,
    spec,
    selection,
    mapping,
    moves,
    path,
  ]: G_EE['move_subgraph_into']
): GraphMoveSubgraphIntoMoment['data'] {
  return {
    graphId,
    spec,
    selection,
    mapping,
    moves,
    path,
  }
}

export function stringifyMoveSubgraphIntoEventData(
  data: GraphMoveSubgraphIntoMoment['data']
) {
  return data
}

export function watchGraphMoveSubgraphIntoEvent(
  event: 'move_subgraph_into',
  graph: Graph,
  callback: (moment: GraphMoveSubgraphIntoMoment) => void
): () => void {
  const listener = (...args: G_EE['move_subgraph_into']) => {
    const data = stringifyMoveSubgraphIntoEventData(
      extractMoveSubgraphIntoEventData(...args)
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
