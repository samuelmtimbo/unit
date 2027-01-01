import { CH } from '@_unit/unit/types/interface/CH'
import { ServerSocket } from '../../../../../API'
import { Done } from '../../../../../Class/Functional/Done'
import { Fail } from '../../../../../Class/Functional/Fail'
import { Holder } from '../../../../../Class/Holder'
import { System } from '../../../../../system'
import { Unlisten } from '../../../../../types/Unlisten'
import { wrapServerSocket } from '../../../../../wrap/ServerSocket'
import { ID_UPGRADE } from '../../../../_ids'

export type I = {
  url: any
  close: any
}

export type O = {
  socket: CH
}

export default class Upgrade extends Holder<I, O> {
  private _unlisten: Unlisten

  constructor(system: System) {
    super(
      {
        fi: ['url'],
        fo: ['socket'],
        i: [],
        o: [],
      },
      {
        input: {},
        output: {
          socket: {
            ref: true,
          },
        },
      },
      system,
      ID_UPGRADE,
      'close'
    )
  }

  async f({ url }: I, done: Done<O>, fail: Fail): Promise<void> {
    const {
      cache: { requests, responses, ws, wss },
      api: {
        http: { handleUpgrade },
      },
    } = this.__system

    const _request = requests[url]
    const _response = responses[url]

    if (!_request) {
      fail('request not found')

      return
    }

    let serverSocket: ServerSocket

    try {
      serverSocket = await handleUpgrade(_request, _response, ws, wss)
    } catch (err) {
      fail(err.message)

      return
    }

    const socket = wrapServerSocket(serverSocket, this.__system)

    done({ socket })
  }

  d() {
    if (this._unlisten) {
      this._unlisten()

      this._unlisten = undefined
    }
  }

  public onIterDataInputData(name: keyof I, data: any): void {
    super.onIterDataInputData(name, data)
  }
}
