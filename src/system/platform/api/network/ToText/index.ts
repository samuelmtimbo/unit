import { $ } from '../../../../../Class/$'
import { Done } from '../../../../../Class/Functional/Done'
import { Fail } from '../../../../../Class/Functional/Fail'
import { Semifunctional } from '../../../../../Class/Semifunctional'
import { System } from '../../../../../system'
import { BO } from '../../../../../types/interface/BO'
import { ID_TO_TEXT } from '../../../../_ids'

export type I = {
  body: BO & $
  any: any
}

export type O = {
  text: string
  done: any
}

export default class ToText extends Semifunctional<I, O> {
  constructor(system: System) {
    super(
      {
        fi: ['body', 'any'],
        fo: ['text'],
        o: ['done'],
      },
      {
        input: {
          body: {
            ref: true,
          },
        },
      },
      system,
      ID_TO_TEXT
    )
  }

  async f({ body }: I, done: Done<O>, fail: Fail) {
    let text: string

    try {
      text = await body.text()
    } catch (err) {
      fail(err.message.toString())

      return
    }

    done({ text })
  }

  b() {
    this._output.done.push(true)
  }
}
