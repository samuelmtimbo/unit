import { Graph } from '../../Class/Graph'
import { GraphAddUnitData } from '../../Class/Graph/interface'
import { G_EE } from '../../types/interface/G'
import { last } from '../../util/array'
import { GraphMoment } from '../GraphMoment'

export interface GraphAddUnitMomentData extends GraphAddUnitData {
  path: string[]
}

export interface GraphAddUnitMoment
  extends GraphMoment<GraphAddUnitMomentData> {}

export function extractAddUnitEventData(
  ...[unitId, bundle, unit, path]: G_EE['add_unit']
): any {
  return {
    unitId,
    bundle,
    path,
  }
}

export function stringifyAddUnitEventData(data: GraphAddUnitData): any {
  return data
}

export function watchGraphAddUnitEvent(
  event: 'add_unit',
  graph: Graph,
  callback: (moment: GraphAddUnitMoment) => void
): () => void {
  const listener = (...args: G_EE['add_unit']) => {
    const data = stringifyAddUnitEventData(extractAddUnitEventData(...args))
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
