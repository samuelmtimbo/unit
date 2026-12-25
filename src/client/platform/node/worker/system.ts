import { parentPort } from 'node:worker_threads'
import { makeRemoteObjectAPI } from '../../../makeRemoteUnitAPI'
import { RemoteRef } from '../../../RemoteRef'
import { boot } from '../boot'

if (!parentPort) {
  throw new Error('This file must be run inside a worker thread')
}

const [system] = boot()

const post = (data: any) => {
  parentPort!.postMessage(data)
}

const api = makeRemoteObjectAPI(system, ['S'])

const ref = new RemoteRef(api, post)

parentPort.on('message', (data) => {
  ref.exec(data)
})
