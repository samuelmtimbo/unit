import { boot } from '../../../../boot'
import { RemoteRef } from '../../../RemoteRef'
import { makeRemoteObjectAPI } from '../../../makeRemoteUnitAPI'
import { workerApi } from '../../worker/boot'

const system = boot(null, workerApi())

const post = (data) => {
  globalThis.postMessage(data, null)
}

const api = makeRemoteObjectAPI(system, ['S'])

const ref = new RemoteRef(api, post)

globalThis.onmessage = function (event: MessageEvent) {
  const { data } = event

  ref.exec(data)
}
