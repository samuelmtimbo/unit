import { createReadStream, existsSync, mkdirSync, statSync } from 'fs'
import { readJson, writeJSON } from 'fs-extra'

import * as os from 'os'
import * as path from 'path'

import { Graph } from '../Class/Graph'
import { RemoteRef } from '../client/RemoteRef'
import { $makeRemoteObjectAPI } from '../client/makeRemoteUnitAPI'
import { boot } from '../client/platform/node/boot'
import { html } from '../html'
import { injectUserBundle } from '../injectBundle'
import { PATH_PUBLIC } from '../path'
import { remapBundle } from '../spec/remapBundle'
import { BundleSpec } from '../types/BundleSpec'
import { UCGJEE } from '../types/interface/UCGJEE'
import { $G } from '../types/interface/async/$G'
import { Async } from '../types/interface/async/Async'
import { uuid } from '../util/id'
import { LOCAL_IP_ADDRESS } from './ip'
import { files } from './middleware'
import { PORT } from './port'

import { createServer, IncomingMessage, ServerResponse } from 'http'
import { join, normalize, sep } from 'path'
import { WebSocket, WebSocketServer } from 'ws'
import { deepSet_ } from '../deepSet'
import { emptySpec } from '../spec/util'
import { clone } from '../util/clone'
import BUNDLE_DEFAULT from './bundle.json'
import BUNDLE_SERVER from './server.json'

/* eslint-disable no-console */

export type ServerOpt = {
  port?: string | number
  server?: boolean
  persistent?: boolean
  debug?: boolean
}

type Middleware = (
  req: IncomingMessage,
  res: ServerResponse,
  next: (error?: Error | null) => void
) => void

type Logger = (...args: any[]) => void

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
  publicDir: string,
  log?: Logger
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
    log?.('static: bad request URL', req.url)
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
    log?.('static: forbidden path', { pathname, filePath })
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
      MIME_TYPES[path.extname(target).toLowerCase()] ??
      'application/octet-stream'

    log?.('static: serving file', { target, contentType, size: stat.size })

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

function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
): (this: ThisParameterType<T>, ...args: Parameters<T>) => void {
  let inThrottle = false

  return function (this: ThisParameterType<T>, ...args: Parameters<T>) {
    if (!inThrottle) {
      fn.apply(this, args)
      inThrottle = true

      setTimeout(() => {
        inThrottle = false
      }, limit)
    }
  }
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
  bundle: BundleSpec,
  log?: Logger
): Promise<boolean> {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return false
  }

  let pathname: string

  try {
    pathname = new URL(req.url ?? '/', 'http://localhost').pathname
  } catch {
    log?.('index: bad request URL', req.url)
    sendText(res, 400, 'Bad Request')
    return true
  }

  if (pathname === '/' || pathname === '/index.html') {
    log?.('index: serving HTML', { pathname })
    const html_ = await html({}, bundle)

    sendHtml(req, res, html_)

    return true
  }

  return false
}

export async function serve(opt: ServerOpt = { port: PORT }) {
  const { port = PORT, debug = false } = opt

  const log: Logger = (...args: any[]) => {
    if (debug) {
      console.log('[debug]', ...args)
    }
  }

  log('initializing server', {
    port,
    server: Boolean(opt.server),
    persistent: opt.persistent,
  })

  const fileMiddleware = files() as Middleware

  const server = createServer(async (req, res) => {
    const { url, method } = req
    const startTime = Date.now()

    log('http: request', {
      method,
      url,
      remoteAddress: req.socket.remoteAddress,
    })

    if (debug) {
      res.on('finish', () => {
        log('http: response', {
          method,
          url,
          statusCode: res.statusCode,
          durationMs: Date.now() - startTime,
        })
      })
    }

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

    if (await interceptIndex(req, res, bundle, log)) {
      return
    }

    if (serveStatic(req, res, PATH_PUBLIC, log)) {
      return
    }

    log('http: delegating to fileMiddleware', { method, url })

    fileMiddleware(req, res, (error) => {
      if (res.writableEnded || res.destroyed) {
        return
      }

      if (error) {
        console.error(error)

        sendText(res, 500, 'Internal Server Error')

        return
      }

      if (serveStatic(req, res, PATH_PUBLIC, log)) {
        return
      }

      log('http: not found', { method, url })
      sendText(res, 404, 'Not Found')
    })
  })

  function onListening() {
    console.log(`http://localhost:${port}`)
    console.log(`http://${LOCAL_IP_ADDRESS}:${port}`)
    log('server listening', { port, publicDir: PATH_PUBLIC })
  }

  function onError(error: any) {
    log('server error', error)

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
    const { PERSISTANT: PERSISTENT_STR = 'true', HOSTNAME = 'localhost' } =
      process?.env as unknown as Record<string, string>

    const UNIT_DIR = getAppDataDir('unit')
    const PERSISTANT = PERSISTENT_STR === 'true' ? true : false

    let persistant = opt.persistent ?? PERSISTANT

    let connectedSockets = []
    let connectedUnlisten = []

    let connectionCount = 0

    let idleTimeout: number

    let bundle: BundleSpec = {}
    let graph: Graph

    const filename = `${port}.json`

    const bundlePath = path.join(UNIT_DIR, filename)

    log('server mode config', { bundlePath, persistant, hostname: HOSTNAME })

    try {
      bundle = await readJson(bundlePath)
      log('bundle: loaded from disk', { bundlePath })
    } catch (err) {
      log('bundle: starting fresh (could not read existing bundle)', {
        bundlePath,
      })
    }

    async function snapshot_(bundle: BundleSpec): Promise<any> {
      log('bundle: writing snapshot', { bundlePath })

      await writeJSON(bundlePath, bundle)
    }

    const snapshot = throttle(snapshot_, 1000)

    const restart = () => {
      log('graph: restarting', { connectedSockets: connectedSockets.length })

      if (graph) {
        try {
          graph.destroy()
        } catch (err) {
          log('graph: destroy error', err)
        }
      }

      const [system] = boot({
        specs: {},
        env: {
          HOSTNAME,
        },
      })

      bundle.spec = bundle.spec || emptySpec()
      bundle.spec.id = bundle.spec.id || uuid()

      const map = injectUserBundle(system, bundle)

      remapBundle(bundle, map)

      graph = new Graph(bundle.spec ?? {}, {}, system)

      if (persistant) {
        graph.addListener('edit', () => {
          log('graph: edit detected, scheduling snapshot')
          const bundle = graph.getBundleSpec()

          snapshot(bundle)
        })
      }

      graph.play()
      log('graph: playing')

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
          log('ws: send error', err)
        }
      }

      const $graph: $G = Async(graph, UCGJEE, graph.__system.async)

      const $api = $makeRemoteObjectAPI($graph, UCGJEE)

      const $ref = new RemoteRef($api, post)

      const onmessage = (message) => {
        const json = message.toString()

        log('ws: message received', { bytes: json.length })

        const data = JSON.parse(json)

        try {
          $ref.exec(data)
        } catch (err) {
          log('ws: exec error', err)
        }

        if (idleTimeout) {
          clearTimeout(idleTimeout)

          idleTimeout = undefined
        }
      }

      const onclose = () => {
        connectionCount--
        log('ws: disconnected', { connectionCount })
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
      log('ws: upgrade request', {
        url: req.url,
        remoteAddress: req.socket.remoteAddress,
      })

      function refuse() {
        log('ws: upgrade refused')
        socket.destroy()
      }

      function upgrade(callback: (ws: WebSocket) => void) {
        try {
          wss.handleUpgrade(req, socket, head, function done(ws) {
            callback(ws)
          })
        } catch (err) {
          log('ws: upgrade error', err)
          refuse()

          return
        }
      }

      upgrade(async (ws: WebSocket) => {
        connectionCount++

        log('ws: connected', { connectionCount })

        connectedSockets.push(ws)

        listenSocket(ws)
      })
    })
  }

  server.on('error', onError)
  server.listen(port, onListening)

  return server
}
