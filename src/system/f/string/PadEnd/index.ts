import { Functional } from '../../../../Class/Functional'
import { Done } from '../../../../Class/Functional/Done'
import { System } from '../../../../system'
import { ID_PAD_END } from '../../../_ids'

export interface I {
  str: string
  length: number
  fill: string
}

export interface O {
  str: string
}

export default class PadEnd extends Functional<I, O> {
  constructor(system: System) {
    super(
      {
        i: ['str', 'length', 'fill'],
        o: ['str'],
      },
      {},
      system,
      ID_PAD_END
    )
  }

  f({ str, length, fill }: I, done: Done<O>): void {
    done({
      str: str.padEnd(length, fill),
    })
  }
}
