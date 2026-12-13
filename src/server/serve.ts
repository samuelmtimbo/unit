import { mkdirSync } from 'fs'
import { writeJSON } from 'fs-extra'
import { createReadStream, existsSync, statSync } from 'node:fs'
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http'
import { extname, join, normalize, sep } from 'node:path'
import * as os from 'os'
import * as path from 'path'
import { WebSocket, WebSocketServer } from 'ws'
import { Graph } from '../Class/Graph'
import { RemoteRef } from '../client/RemoteRef'
import { $makeRemoteObjectAPI } from '../client/makeRemoteUnitAPI'
import { boot } from '../client/platform/node/boot'
import { html } from '../html'
import { injectUserBundle } from '../injectBundle'
import { PATH_PUBLIC } from '../path'
import { remapBundle } from '../spec/remapBundle'
import _specs from '../system/_specs'
import { BundleSpec } from '../types/BundleSpec'
import { UCGJEE } from '../types/interface/UCGJEE'
import { $G } from '../types/interface/async/$G'
import { Async } from '../types/interface/async/Async'
import { uuidNotIn } from '../util/id'
import { LOCAL_IP_ADDRESS } from './ip'
import { files } from './middleware'
import { PORT } from './port'

import { deepSet_ } from '../deepSet'
import { clone } from '../util/clone'
import BUNDLE_DEFAULT from './bundle.json'
import BUNDLE_SERVER from './server.json'

/* eslint-disable no-console */

export type ServerOpt = {
  port?: string | number
  server?: boolean
}

type Middleware = (
  req: IncomingMessage,
  res: ServerResponse,
  next: (error?: Error | null) => void
) => void

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
}

function sendText(res: ServerResponse, statusCode: number, message: string) {
  res.writeHead(statusCode, {
    'Content-Type': 'text/plain; charset=utf-8',
  })
  res.end(message)
}

function serveStatic(
  req: IncomingMessage,
  res: ServerResponse,
  publicDir: string
): boolean {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return false
  }

  let pathname: string

  try {
    pathname = decodeURIComponent(
      new URL(req.url ?? '/', 'http://localhost').pathname
    )
  } catch {
    sendText(res, 400, 'Bad Request')
    return true
  }

  const relativePath = normalize(pathname.replace(/^[/\\]+/, ''))
  const root = normalize(publicDir)
  const filePath = join(root, relativePath)

  if (
    relativePath === '..' ||
    relativePath.startsWith(`..${sep}`) ||
    (filePath !== root && !filePath.startsWith(root + sep))
  ) {
    sendText(res, 403, 'Forbidden')
    return true
  }

  let target = filePath

  try {
    if (existsSync(target) && statSync(target).isDirectory()) {
      target = join(target, 'index.html')
    }

    if (!existsSync(target) || !statSync(target).isFile()) {
      return false
    }

    const stat = statSync(target)
    const contentType =
      MIME_TYPES[extname(target).toLowerCase()] ?? 'application/octet-stream'

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stat.size,
    })

    if (req.method === 'HEAD') {
      res.end()
    } else {
      const stream = createReadStream(target)

      stream.on('error', (error) => {
        console.error('Static file read error:', error)

        if (!res.headersSent) {
          sendText(res, 500, 'Internal Server Error')
        } else {
          res.destroy(error)
        }
      })

      stream.pipe(res)
    }

    return true
  } catch (error) {
    console.error('Static file error:', error)
    sendText(res, 500, 'Internal Server Error')
    return true
  }
}

export function getAppDataDir(appName = 'unit'): string {
  if (process.env.UNIT_DATA_DIR) {
    return path.resolve(process.env.UNIT_DATA_DIR)
  }

  let baseDir: string
  if (process.platform === 'win32') {
    baseDir =
      process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local')
  } else if (process.platform === 'darwin') {
    baseDir = path.join(os.homedir(), 'Library', 'Application Support')
  } else {
    baseDir =
      process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share')
  }

  const dir = path.join(baseDir, appName)
  mkdirSync(dir, { recursive: true })
  return dir
}

function generateIndexHtml(req: IncomingMessage): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Unit</title>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>`
}

function sendHtml(req: IncomingMessage, res: ServerResponse, html: string) {
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Length': Buffer.byteLength(html, 'utf-8'),
  })

  if (req.method === 'HEAD') {
    res.end()
  } else {
    res.end(html)
  }
}

async function interceptIndex(
  req: IncomingMessage,
  res: ServerResponse,
  bundle: BundleSpec
): Promise<boolean> {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return false
  }

  let pathname: string

  try {
    pathname = new URL(req.url ?? '/', 'http://localhost').pathname
  } catch {
    sendText(res, 400, 'Bad Request')
    return true
  }

  if (pathname === '/' || pathname === '/index.html') {
    const html_ = await html({}, bundle)

    sendHtml(req, res, html_)

    return true
  }

  return false
}

export async function serve(opt: ServerOpt = { port: PORT }) {
  const { port = PORT } = opt

  const fileMiddleware = files() as Middleware

  const server = createServer(async (req, res) => {
    const { url, method } = req

    res.setHeader('Access-Control-Allow-Origin', '*')
    res.setHeader(
      'Access-Control-Allow-Methods',
      'GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS'
    )
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Origin, X-Requested-With, Content-Type, Accept, Authorization'
    )

    if (method === 'OPTIONS') {
      res.writeHead(200)
      res.end()

      return
    }

    const bundle = clone(
      opt.server ? BUNDLE_SERVER : BUNDLE_DEFAULT
    ) as BundleSpec

    if (opt.server) {
      deepSet_(
        bundle,
        [
          'spec',
          'units',
          'websocketremotegraph',
          'input',
          'url',
          'data',
          'data',
        ],
        `http://localhost:${port}`
      )
    }

    if (await interceptIndex(req, res, bundle)) {
      return
    }

    if (serveStatic(req, res, PATH_PUBLIC)) {
      return
    }

    fileMiddleware(req, res, (error) => {
      if (res.writableEnded || res.destroyed) {
        return
      }

      if (error) {
        console.error(error)
        sendText(res, 500, 'Internal Server Error')

        return
      }

      if (serveStatic(req, res, PATH_PUBLIC)) {
        return
      }

      sendText(res, 404, 'Not Found')
    })
  })

  function onListening() {
    console.log(`http://localhost:${port}`)
    console.log(`http://${LOCAL_IP_ADDRESS}:${port}`)
  }

  function onError(error: any) {
    if (error.syscall !== 'listen') {
      throw error
    }

    const bind = typeof port === 'string' ? 'Pipe ' + port : 'Port ' + port

    switch (error.code) {
      case 'EACCES':
        console.error(bind + ' requires elevated privileges')
        process.exit(1)
        break
      case 'EADDRINUSE':
        console.error(bind + ' is already in use')
        process.exit(1)
        break
      default:
        throw error
    }
  }

  if (opt.server) {
    const {
      PERSISTANT: PERSISTANT_STR = 'false',
      SNAPSHOT_PERIOD: SNAPSHOT_PERIOD_STR = `${60 * 1000}`,
      TEMPORARY: TEMPORARY_STR = 'true',
      TIMEOUT: TIMEOUT_STR = `${10 * 60 * 1000}`,
      HOSTNAME = 'localhost',
    } = process?.env as unknown as Record<string, string>

    const BUNDLE_PATH = getAppDataDir('unit')
    const TIMEOUT = Number.parseInt(TIMEOUT_STR)
    const TEMPORARY = TEMPORARY_STR === 'true' ? true : false
    const PERSISTANT = PERSISTANT_STR === 'true' ? true : false
    const SNAPSHOT_PERIOD = Number.parseInt(SNAPSHOT_PERIOD_STR)

    let temporary = TEMPORARY
    let timeout = TIMEOUT
    let persistant = PERSISTANT

    let connectedSockets = []
    let connectedUnlisten = []

    let connectionCount = 0

    let idleTimeout: NodeJS.Timeout

    let id: string = uuidNotIn(_specs)
    let bundle: BundleSpec = { spec: { name: 'untitled', id }, specs: {} }
    let graph: Graph

    async function snapshot(bundle: BundleSpec): Promise<any> {
      await writeJSON(BUNDLE_PATH, bundle)
    }

    const restart = () => {
      if (graph) {
        try {
          graph.destroy()
        } catch (err) {
          //
        }
      }

      const [system] = boot({
        specs: {},
        env: {
          HOSTNAME,
        },
      })

      const map = injectUserBundle(system, bundle)

      remapBundle(bundle, map)

      graph = new Graph(bundle.spec ?? {}, {}, system)

      graph.play()

      for (const unlisten of connectedUnlisten) {
        unlisten()
      }

      connectedUnlisten = []

      for (const ws of connectedSockets) {
        listenSocket(ws)
      }
    }

    const listenSocket = (ws: WebSocket) => {
      const post = (data: any) => {
        try {
          ws.send(JSON.stringify(data))
        } catch (err) {
          //
        }
      }

      const $graph: $G = Async(graph, UCGJEE, graph.__system.async)

      const $api = $makeRemoteObjectAPI($graph, UCGJEE)

      const $ref = new RemoteRef($api, post)

      if (persistant) {
        if (SNAPSHOT_PERIOD) {
          setInterval(async () => {
            try {
              $graph.$getBundle(
                { deep: false },
                async (bundle_: BundleSpec) => {
                  bundle = bundle_

                  await snapshot(bundle)
                }
              )
            } catch (err) {
              //
            }
          }, SNAPSHOT_PERIOD)
        }
      }

      const onmessage = (message) => {
        const json = message.toString()

        const data = JSON.parse(json)

        try {
          $ref.exec(data)
        } catch (err) {
          //
        }

        if (idleTimeout) {
          clearTimeout(idleTimeout)

          idleTimeout = undefined
        }
      }

      const onclose = () => {
        connectionCount--

        if (connectionCount === 0) {
          if (temporary) {
            idleTimeout = setTimeout(async () => {
              if (connectionCount === 0) {
                if (temporary) {
                  if (persistant) {
                    try {
                      const bundle = graph.getBundleSpec()

                      await snapshot(bundle)
                    } catch (err) {
                      //
                    }
                  }

                  try {
                    await stop()
                  } catch (err) {
                    //
                  }
                }
              }
            }, timeout)
          }
        }
      }

      ws.on('message', onmessage)
      ws.on('close', onclose)

      const unlisten = () => {
        ws.off('message', onmessage)
        ws.off('close', onclose)
      }

      connectedUnlisten.push(unlisten)
    }

    restart()

    const wss = new WebSocketServer({ noServer: true })

    server.on('upgrade', async function upgrade(req, socket, head: Buffer) {
      function refuse() {
        socket.destroy()
      }

      function upgrade(callback: (ws: WebSocket) => void) {
        try {
          wss.handleUpgrade(req, socket, head, function done(ws) {
            callback(ws)
          })
        } catch (err) {
          refuse()

          return
        }
      }

      upgrade(async (ws: WebSocket) => {
        connectionCount++

        connectedSockets.push(ws)

        listenSocket(ws)
      })
    })
  }

  server.on('error', onError)
  server.listen(port, onListening)

  return server
}
