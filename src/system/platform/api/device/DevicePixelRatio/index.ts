import { Functional } from '../../../../../Class/Functional'
import { Done } from '../../../../../Class/Functional/Done'
import { System } from '../../../../../system'
import { ID_DEVICE_PIXEL_RATIO } from '../../../../_ids'

export interface I {
  any: any
}

export interface O {
  dpr: number
}

export default class DevicePixelRatio extends Functional<I, O> {
  constructor(system: System) {
    super(
      {
        i: ['any'],
        o: ['dpr'],
      },
      {},
      system,
      ID_DEVICE_PIXEL_RATIO
    )
  }

  async f({}: I, done: Done<O>) {
    const {
      api: {
        screen: { devicePixelRatio },
      },
    } = this.__system

    const dpr = devicePixelRatio

    done({
      dpr,
    })
  }
}
