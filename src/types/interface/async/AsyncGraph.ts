import { Graph } from '../../../Class/Graph'
import { UCGJEE } from '../UCGJEE'
import { $Graph } from './$Graph'
import { Async } from './Async'

export const AsyncGraph = (graph: Graph): $Graph => {
  return Async(graph, UCGJEE, graph.__system.async)
}
