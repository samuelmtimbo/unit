import { API } from '../../../../API'
import { APINotSupportedError } from '../../../../exception/APINotImplementedError'
import { BootOpt } from '../../../../system'

export function webWorker(window: Window, opt: BootOpt): API['worker'] {
  const worker = {
    start() {
      const { origin } = window.location

      const url = `${origin}/_worker.js`

      if (!globalThis.worker) {
        throw new APINotSupportedError('Worker')
      }

      const worker = new globalThis.Worker(url)

      return worker
    },
  }

  return worker
}
