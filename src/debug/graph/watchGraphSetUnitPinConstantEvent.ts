import { $ } from '../../Class/$'
import { Graph } from '../../Class/Graph'
import { GraphSetUnitPinConstantData } from '../../Class/Graph/interface'
import { stringify } from '../../spec/stringify'
import { G_EE } from '../../types/interface/G'
import { last } from '../../util/array'
import { GraphMoment } from '../GraphMoment'

export interface GraphSetUnitPinConstantMomentData
  extends GraphSetUnitPinConstantData {
  data: any
}

export interface GraphSetUnitPinConstantMoment
  extends GraphMoment<GraphSetUnitPinConstantMomentData> {}

export function extractSetUnitPinConstantEventData(
  ...[unitId, type, pinId, constant, data, path]: G_EE['set_unit_pin_constant']
): GraphSetUnitPinConstantMoment['data'] {
  return {
    unitId,
    type,
    pinId,
    constant,
    data,
    path,
  }
}

export function stringifySetUnitPinConstantEventData(
  data: GraphSetUnitPinConstantMoment['data']
) {
  let data_: string

  if (data.data instanceof $) {
    data_ = null
  }

  if (data.data !== undefined) {
    data_ = stringify(data.data)
  }

  return {
    ...data,
    data: data_,
  }
}

export function watchGraphSetUnitPinConstant(
  event: 'set_unit_pin_constant',
  graph: Graph,
  callback: (moment: GraphSetUnitPinConstantMoment) => void
): () => void {
  const listener = (...args: G_EE['set_unit_pin_constant']) => {
    const data = stringifySetUnitPinConstantEventData(
      extractSetUnitPinConstantEventData(...args)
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
