import { Functional } from '../../../../../Class/Functional'
import { Done } from '../../../../../Class/Functional/Done'
import { Fail } from '../../../../../Class/Functional/Fail'
import { System } from '../../../../../system'
import { ID_REPLACE } from '../../../../_ids'

export type I = {
  url: string
}

export type O = {}

export default class Replace extends Functional<I, O> {
  constructor(system: System) {
    super(
      {
        i: ['url'],
        o: [],
      },
      {},
      system,
      ID_REPLACE
    )
  }

  async f({ url }: I, done: Done<O>, fail: Fail): Promise<void> {
    const {
      api: {
        location: { replace },
      },
    } = this.__system

    try {
      replace(url)
    } catch (err) {
      fail(err.message?.toLowerCase())
    }

    done({})
  }
}
