import { System } from './system'

export function destroy(system: System) {
  const {
    global: { graph },
  } = system

  for (const _specId in graph) {
    for (const _graphId in graph[_specId]) {
      const _graph = graph[_specId][_graphId]

      _graph.destroy()
    }
  }
}
