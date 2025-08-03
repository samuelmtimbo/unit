import { Graph } from '../../Class/Graph'
import { GraphSetMetadataData } from '../../Class/Graph/interface'
import { Moment } from '../Moment'

export interface GraphSetMetadataMomentData extends GraphSetMetadataData {
  path: string[]
}

export interface GraphMetadataMoment
  extends Moment<GraphSetMetadataMomentData> {}

export function watchGraphSetMetadataEvent(
  event: 'set_metadata',
  graph: Graph,
  callback: (moment) => void
): () => void {
  const listener = (path_: string[], value: any, path: string[]) => {
    callback({
      type: 'graph',
      event,
      data: {
        path_,
        value,
        path,
      },
    })
  }

  graph.prependListener(event, listener)

  return () => {
    graph.removeListener(event, listener)
  }
}
