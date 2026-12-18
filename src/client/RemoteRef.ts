import { CALL, GET, REF, REF_EXEC, UNWATCH, WATCH } from '../constant/STRING'
import { Dict } from '../types/Dict'
import { Unlisten } from '../types/Unlisten'
import { RemoteAPI, RemoteAPIData } from './RemoteAPI'

export class RemoteRef {
  private _api: RemoteAPI
  private _unlisten: Dict<Unlisten> = {}
  private _ref: Dict<RemoteRef> = {}

  private _post: (data: any) => void

  constructor(API: RemoteAPI, post: (data: any) => void) {
    this._api = API
    this._post = post
  }

  exec(data: RemoteAPIData): void {
    const { type, data: _data } = data

    switch (type) {
      case GET:
        {
          const { id, method, data: __data } = _data

          this._api[GET][method](__data, (data, err) => {
            this._post({ type: GET, data: { id, data, err } })
          })
        }
        break
      case CALL:
        {
          const { id, method, data: __data, callId } = _data

          this._api[CALL][method](
            __data,
            (data, err) => {
              this._post({ type: CALL, data: { id, data, err } })
            },
            callId
          )
        }
        break
      case WATCH:
        {
          const { id, method, data: __data } = _data

          const unlisten = this._api[WATCH][method](__data, (data, err) => {
            this._post({ type: WATCH, data: { id, data, err } })
          })

          this._unlisten[id] = unlisten
        }
        break
      case UNWATCH:
        {
          const { id } = _data

          const unlisten = this._unlisten[id]

          if (unlisten) {
            unlisten()

            delete this._unlisten[id]
          }
        }
        break
      case REF:
        {
          const { id, method, data: __data } = _data

          const ref = this._api[REF][method](__data)

          if (!ref) {
            return
          }

          const remote_ref = new RemoteRef(ref, (data) => {
            this._post({ type: REF, data: { id, data } })
          })

          this._ref[id] = remote_ref
        }
        break
      case REF_EXEC:
        {
          const { id, data: __data } = _data

          const ref = this._ref[id]

          if (!ref) {
            break
          }

          ref.exec(__data)
        }

        break
      default:
        throw new Error('invalid remote API data type')
    }
  }
}
