import { uuidNotIn } from '@_unit/unit/util/id'
import { EventSource } from 'eventsource'
import * as fs from 'fs/promises'
import * as http from 'http'
import { JSDOM } from 'jsdom'
import { ReadableStream as ReadableStream_ } from 'node:stream/web'
import { Worker as NodeWorker } from 'node:worker_threads'
import * as path from 'path'
import { MessageEvent, WebSocket, WebSocketServer } from 'ws'
import {
  API,
  Server,
  ServerHandler,
  ServerOpt,
  ServerRequest,
  ServerResponse,
  ServerSocket,
} from '../../../API'
import { PATH_UNIT } from '../../../path'
import { BootOpt, IFilePickerOpt, System } from '../../../system'
import { Callback } from '../../../types/Callback'
import { Dict } from '../../../types/Dict'
import { Unlisten } from '../../../types/Unlisten'
import { mapObjVK } from '../../../util/object'
import { stringToReadableStream } from '../../../util/readable'
import { Waiter } from '../../../Waiter'
import { SYSTEM_ROOT_ID } from '../../constants/SYSTEM_ROOT_ID'
import { CUSTOM_HEADER_X_WEBSOCKET_ID } from '../web/api/http'
import { searchToQuery } from '../web/api/intercept'
import { webBoot } from '../web/boot'
import { NoopCanvasRenderingContext2D } from './canvas'
import { NodeFileSystemFileHandle } from './file'
import { FileSystemLocalStorage } from './localStorage'

function incomingMessageToReadableStream(
  system: System,
  incomingMessage: http.IncomingMessage
): ReadableStream<any> {
  const {
    api: {
      window: { ReadableStream },
    },
  } = system

  return new ReadableStream({
    start(controller) {
      incomingMessage.on('data', (chunk) => {
        controller.enqueue(new Uint8Array(chunk))
      })

      incomingMessage.on('end', () => {
        controller.close()
      })

      incomingMessage.on('error', (err) => {
        controller.error(err)
      })
    },
  })
}

export function serverResponseBodyToReadableStream(
  system: System,
  body: ServerResponse['body']
) {
  const {
    api: {
      window: { ReadableStream },
    },
  } = system

  if (typeof body === 'string') {
    return stringToReadableStream(system, body)
  } else if (body instanceof ReadableStream) {
    return body
  } else {
    throw new Error('unsupported body')
  }
}

class NodeWebWorkerAdapter implements Worker {
  private _worker: NodeWorker
  private _listeners = new Map<
    EventListenerOrEventListenerObject,
    (...args: any[]) => void
  >()

  onmessage: Worker['onmessage'] = null
  onmessageerror: Worker['onmessageerror'] = null
  onerror: Worker['onerror'] = null

  constructor(filename: string | URL) {
    this._worker = new NodeWorker(filename, {})

    this._worker.on('message', (data) => {
      this.onmessage?.({ data } as any)
    })

    this._worker.on('messageerror', (error) => {
      this.onmessageerror?.({ data: error } as any)
    })

    this._worker.on('error', (error) => {
      this.onerror?.({ error, message: error.message } as any)
    })
  }

  postMessage(
    message: any,
    transfer?: Transferable[] | StructuredSerializeOptions
  ): void {
    if (Array.isArray(transfer)) {
      this._worker.postMessage(message, transfer as any)
    } else if (transfer?.transfer) {
      this._worker.postMessage(message, transfer.transfer as any)
    } else {
      this._worker.postMessage(message)
    }
  }

  terminate(): void {
    void this._worker.terminate()
  }

  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject
  ): void {
    const wrapped = (payload: any) => {
      const event =
        type === 'error'
          ? ({ error: payload, message: payload?.message } as ErrorEvent)
          : ({ data: payload } as MessageEvent)

      if (typeof listener === 'function') {
        listener.call(this, event)
      } else {
        listener.handleEvent(event as any)
      }
    }

    this._listeners.set(listener, wrapped)
    this._worker.on(type, wrapped)
  }

  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject
  ): void {
    const wrapped = this._listeners.get(listener)
    if (wrapped) {
      this._worker.off(type, wrapped)
      this._listeners.delete(listener)
    }
  }

  dispatchEvent(_event: Event): boolean {
    return false
  }
}

export function nodeWorker(opt: BootOpt): API['worker'] {
  const worker: API['worker'] = {
    start() {
      const workerPath = path.resolve(PATH_UNIT, 'public/_node_worker.js')

      return new NodeWebWorkerAdapter(workerPath)
    },
  }

  return worker
}

export function boot(opt?: BootOpt): [System, Unlisten] {
  let { window } = new JSDOM(`<div id="${SYSTEM_ROOT_ID}"></div>`, {
    url: 'http://localhost',
  })

  const root = window.document.getElementById(SYSTEM_ROOT_ID)

  let localStorage: Storage = window.localStorage

  if (opt?.dir) {
    const fileSystemDir = path.join(opt.dir, opt.path ?? '')

    localStorage = new FileSystemLocalStorage(
      path.join(fileSystemDir, '.localStorage')
    )

    window = new Proxy(window, {
      get(target, prop, receiver) {
        if (prop === 'localStorage') {
          return localStorage
        }

        return Reflect.get(target, prop, receiver)
      },
    })
  }

  window.fetch = globalThis.fetch
  window.HTMLCanvasElement.prototype.getContext = <
    T extends '2d' | 'webgl' | 'webgl2' | 'bitmaprenderer',
  >(
    contextId: T
  ): T extends '2d' ? CanvasRenderingContext2D : any => {
    if (contextId === '2d') {
      return new NoopCanvasRenderingContext2D()
    }

    return null
  }

  window.Worker = NodeWebWorkerAdapter

  // @ts-ignore
  window.WebSocket = WebSocket

  // @ts-ignore
  const [system, unlisten] = webBoot(window, root, opt)

  // @ts-ignore
  system.api.window.ReadableStream = ReadableStream_

  system.api.text.TextEncoder = TextEncoder
  system.api.text.TextDecoder = TextDecoder

  const wss = new WebSocketServer({ noServer: true })

  async function handleIncoming(
    req: http.IncomingMessage,
    socket: any,
    head: any,
    handler: ServerHandler
  ): Promise<ServerResponse> {
    const headers = mapObjVK(req.headers, (value) => {
      return (Array.isArray(value) ? value : [value]).join(', ')
    }) as Dict<string>

    const { method } = req

    // @ts-ignore
    const protocol = req.socket.encrypted ? 'https' : 'http'

    const url = `${protocol || 'http'}://${req.headers.host}${req.url}`

    const { pathname: path, port, hostname, origin, search } = new URL(url)

    const query = searchToQuery(search)

    const body = incomingMessageToReadableStream(system, req)

    const request: ServerRequest = {
      url,
      protocol,
      headers,
      method,
      query,
      path,
      search,
      hostname,
      origin,
      port,
      body,
      _: {
        req,
        head,
        socket,
      },
    }

    const response: ServerResponse = await handler(request)

    return response
  }

  system.api.http.createServer = (opt: ServerOpt) => {
    const server: Server = {
      listen: function (
        port: number,
        handler: ServerHandler,
        onerror: Callback
      ): Unlisten {
        const server = http.createServer(
          async (req: http.IncomingMessage, res: http.ServerResponse) => {
            const response = await handleIncoming(
              req,
              undefined,
              undefined,
              handler
            )

            if (response.status >= 100 && response.status <= 599) {
              res.writeHead(response.status, '', response.headers)

              res.flushHeaders()
            } else {
              res.writeHead(500)

              res.end()

              return
            }

            const reader = serverResponseBodyToReadableStream(
              system,
              response.body
            ).getReader()

            try {
              while (true) {
                const { done, value } = await reader.read()

                if (done) {
                  break
                }

                res.write(value)
              }

              res.end()
            } catch (error) {
              res.statusCode = 500

              res.end('Internal Server Error')
            }
          }
        )

        server.on('upgrade', async (req, socket, head) => {
          await handleIncoming(req, socket, head, handler)
        })

        server.on('error', async (err) => {
          if (
            err.message.startsWith('listen EADDRINUSE: address already in use')
          ) {
            onerror('address/port already in use')
          } else {
            onerror(err.message)
          }
        })

        server.listen(port)

        return () => {
          server.close()
        }
      },
    }

    return server
  }

  system.api.http.EventSource = EventSource

  system.api.http.handleUpgrade = async (
    request: ServerRequest,
    response: Waiter<ServerResponse>
  ) => {
    return new Promise(async (resolve) => {
      const req = request._.req as http.IncomingMessage
      const head = await request._.head
      const socket = request._.socket

      wss.handleUpgrade(req, socket, head, (ws) => {
        const socket: ServerSocket = {
          send: function (
            data: string | ArrayBufferLike | Blob | ArrayBufferView
          ): void {
            ws.send(data)
          },

          set onmessage(
            handler: (
              data: string | ArrayBufferLike | Blob | ArrayBufferView | Buffer[]
            ) => void
          ) {
            ws.onmessage = (event: MessageEvent) => {
              const { data } = event

              handler(data)
            }
          },

          set onclose(handler: (code: number, message: string) => void) {
            ws.onclose = (event) => {
              const { code, reason } = event

              handler(code, reason)
            }
          },

          set onopen(handler: (data: any) => void) {
            ws.onopen = (event) => {
              handler({})
            }
          },

          set onerror(handler: (message: string) => void) {
            ws.onerror = (event) => {
              const { message } = event

              handler(message)
            }
          },
        }

        const id = uuidNotIn(wss)

        response.set({
          url: request.url,
          status: 200,
          statusText: 'OK',
          redirected: false,
          bodyUsed: false,
          type: 'basic',
          headers: {
            Connection: 'Upgrade',
            Upgrade: 'websocket',
            'Sec-WebSocket-Accept': '',
            [CUSTOM_HEADER_X_WEBSOCKET_ID]: id,
          },
          body: '',
          ok: true,
        })

        resolve(socket)
      })
    })
  }

  const baseDir = opt?.dir ? path.join(opt.dir, opt.path ?? '') : process.cwd()

  const resolveTargetPath = (pickerOpt?: IFilePickerOpt): string => {
    const startDir = pickerOpt?.startIn
      ? path.resolve(baseDir, pickerOpt.startIn)
      : baseDir
    const fileName = pickerOpt?.suggestedName || pickerOpt?.id || 'untitled'
    return path.join(startDir, fileName)
  }

  system.api.worker = nodeWorker(opt)

  system.api.file = {
    ...system.api.file,
    FileReader: window.FileReader,
    isSaveFilePickerSupported: () => true,
    isOpenFilePickerSupported: () => true,

    showSaveFilePicker: async (
      pickerOpt?: IFilePickerOpt
    ): Promise<FileSystemFileHandle> => {
      const targetPath = resolveTargetPath(pickerOpt)

      return new NodeFileSystemFileHandle(
        targetPath
      ) as unknown as FileSystemFileHandle
    },

    showOpenFilePicker: async (
      pickerOpt?: IFilePickerOpt
    ): Promise<FileSystemFileHandle[]> => {
      const targetPath = resolveTargetPath(pickerOpt)

      await fs.access(targetPath)

      return [
        new NodeFileSystemFileHandle(
          targetPath
        ) as unknown as FileSystemFileHandle,
      ]
    },

    fallbackShowOpenFilePicker: async (
      pickerOpt?: IFilePickerOpt
    ): Promise<File[]> => {
      const handles = await system.api.file.showOpenFilePicker(pickerOpt)

      return Promise.all(handles.map((handle) => handle.getFile()))
    },

    downloadText: async ({ name, text }) => {
      const targetPath = path.join(baseDir, name)

      await fs.mkdir(path.dirname(targetPath), { recursive: true })
      await fs.writeFile(targetPath, text, 'utf-8')
    },

    downloadURL: async ({ name, url }) => {
      const res = await fetch(url)

      if (!res.ok) {
        throw new Error(
          `Failed to download URL: ${res.status} ${res.statusText}`
        )
      }
      const arrayBuffer = await res.arrayBuffer()
      const targetPath = path.join(baseDir, name)

      await fs.mkdir(path.dirname(targetPath), { recursive: true })
      await fs.writeFile(targetPath, Buffer.from(arrayBuffer))
    },
  }

  return [system, unlisten]
}
