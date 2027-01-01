import {
  API,
  Server,
  ServerOpt,
  ServerRequest,
  ServerResponse,
  ServerSocket,
} from '../../../API'
import { Waiter } from '../../../Waiter'
import { APINotSupportedError } from '../../../exception/APINotImplementedError'
import { DisplayMediaAPINotSupported } from '../../../exception/DisplayMediaAPINotSupported'
import { MediaDevicesAPINotSupported } from '../../../exception/MediaDeviceAPINotSupported'
import { MethodNotImplementedError } from '../../../exception/MethodNotImplementedError'
import { System } from '../../../system'
import { Tag } from '../../../system/platform/Style'
import { WebSocketShape } from '../../../system/platform/api/network/WebSocket'
import { Tree } from '../../../tree'
import { Dict } from '../../../types/Dict'
import { DownloadDataOpt } from '../../../types/global/DownloadData'
import { DownloadURLOpt } from '../../../types/global/DownloadURL'
import { LayoutNode } from '../../LayoutNode'
import { Theme } from '../../theme'

export function workerApi(): API {
  const api: API = {
    selection: {
      containsSelection: () => {
        throw new APINotSupportedError('Selection')
      },
      removeSelection: () => {
        throw new APINotSupportedError('Selection')
      },
    },
    file: {
      isSaveFilePickerSupported: () => false,
      isOpenFilePickerSupported: () => false,
      showOpenFilePicker: () => {
        throw new APINotSupportedError('File System')
      },
      showSaveFilePicker: () => {
        throw new APINotSupportedError('File System')
      },
      fallbackShowOpenFilePicker: () => {
        throw new APINotSupportedError('File System')
      },
      downloadText: (opt: DownloadDataOpt): Promise<void> => {
        throw new APINotSupportedError('Download')
      },
      downloadURL: (opt: DownloadURLOpt): Promise<void> => {
        throw new APINotSupportedError('Download')
      },
      FileReader: undefined,
    },
    animation: {
      requestAnimationFrame: () => {
        throw new APINotSupportedError('Animation Frame')
      },
      cancelAnimationFrame: () => {
        throw new APINotSupportedError('Animation Frame')
      },
    },
    device: {
      vibrate: () => {
        throw new APINotSupportedError('Vibration')
      },
    },
    geolocation: {
      getCurrentPosition: () => {
        throw new APINotSupportedError('Geolocation')
      },
    },
    input: {
      keyboard: {},
      gamepad: {
        getGamepad: () => {
          throw new APINotSupportedError('Gamepad')
        },
        addEventListener: (
          type: 'gamepadconnected' | 'gamepaddisconnected',
          listener: (ev: GamepadEvent) => any,
          options?: boolean | AddEventListenerOptions
        ) => {
          throw new APINotSupportedError('Gamepad')
        },
      },
      pointer: {
        getPointerPosition(pointerId: number) {
          throw new APINotSupportedError('Pointer')
        },
        setPointerCapture(
          element: HTMLElement | SVGElement,
          pointerId: number
        ) {
          throw new APINotSupportedError('Pointer Capture')
        },
        isPointerCaptured(pointerId: number) {
          throw new APINotSupportedError('Pointer Capture')
        },
      },
    },
    media: {
      getUserMedia: () => {
        throw new MediaDevicesAPINotSupported()
      },
      getDisplayMedia: () => {
        throw new DisplayMediaAPINotSupported()
      },
      enumerateDevices: () => {
        throw new APINotSupportedError('Enumerate Media Devices')
      },
      image: {
        createImageBitmap: () => {
          throw new APINotSupportedError('Image Bitmap')
        },
      },
    },
    screen: {
      devicePixelRatio: 1,
      wakeLock: {
        request: () => {
          throw new APINotSupportedError('Screen Wake Lock')
        },
      },
    },
    bluetooth: {
      requestDevice: () => {
        throw new APINotSupportedError('Bluetooth')
      },
    },
    clipboard: {
      read: () => {
        throw new APINotSupportedError('Clipboard')
      },
      readText: () => {
        throw new APINotSupportedError('Clipboard')
      },
      writeText: () => {
        throw new APINotSupportedError('Clipboard')
      },
    },
    http: {
      fetch: () => {
        throw new APINotSupportedError('Fetch')
      },
      EventSource: undefined,
      createServer: function (system: System, opt: ServerOpt): Server {
        throw new APINotSupportedError('Server')
      },
      handleUpgrade: function (
        request: ServerRequest,
        response: Waiter<ServerResponse>,
        ws: Dict<WebSocketShape>,
        wss: Dict<ServerSocket>
      ): Promise<ServerSocket> {
        throw new APINotSupportedError('Server')
      },
    },
    speech: {
      SpeechGrammarList: undefined,
      SpeechRecognition: undefined,
      SpeechSynthesis: undefined,
      SpeechSynthesisUtterance: undefined,
    },
    document: {
      createElement<K extends keyof HTMLElementTagNameMap>(
        tagName: K,
        options?: ElementCreationOptions
      ): HTMLElementTagNameMap[K] {
        throw new MethodNotImplementedError()
      },
      createElementNS<K extends keyof SVGElementTagNameMap>(
        namespaceURI: 'http://www.w3.org/2000/svg',
        qualifiedName: K
      ): SVGElementTagNameMap[K] {
        throw new MethodNotImplementedError()
      },
      createTextNode(text: string): Text {
        throw new MethodNotImplementedError()
      },
      elementFromPoint(x: number, y: number): Element {
        throw new MethodNotImplementedError()
      },
      elementsFromPoint(x: number, y: number): Element[] {
        throw new MethodNotImplementedError()
      },
      getSelection(): Selection {
        throw new APINotSupportedError('Selection')
      },
      createRange(): Range {
        throw new APINotSupportedError('Create Range')
      },
      exitPictureInPicture() {
        throw new MethodNotImplementedError()
      },
      canSelectShadowDom: function (): boolean {
        return false
      },
      MutationObserver: null,
      PositionObserver: null,
      ResizeObserver: null,
      IntersectionObserver: null,
      pictureInPictureElement: undefined,
      addEventListener: function <K extends keyof DocumentEventMap>(
        type: K,
        listener: (this: Document, ev: DocumentEventMap[K]) => any,
        options?: boolean | AddEventListenerOptions
      ): void {
        throw new MethodNotImplementedError()
      },
      removeEventListener: function <K extends keyof DocumentEventMap>(
        type: K,
        listener: (this: Document, ev: DocumentEventMap[K]) => any,
        options?: boolean | EventListenerOptions
      ): void {
        throw new MethodNotImplementedError()
      },
      exitFullscreen: function (): Promise<void> {
        throw new MethodNotImplementedError()
      },
      visibilityState: 'hidden',
      fullscreenElement: undefined,
      documentElement: undefined,
    },
    querystring: {
      stringify: function (obj: Dict<any>): string {
        throw new MethodNotImplementedError()
      },
      parse: function (str: string): Dict<any> {
        throw new MethodNotImplementedError()
      },
    },
    text: {
      measureText: (text: string) => {
        throw new APINotSupportedError('Measure Text')
      },
      TextEncoder: undefined,
      TextDecoder: undefined,
    },
    worker: {
      start: () => {
        throw new APINotSupportedError('Worker')
      },
    },
    db: undefined,
    url: {
      createObjectURL: function (object: any): Promise<string> {
        throw new MethodNotImplementedError()
      },
    },
    uri: {
      encodeURI: function (str: string): string {
        throw new APINotSupportedError('URI')
      },
    },
    alert: {
      alert: function (message: string): void {
        throw new MethodNotImplementedError()
      },
      prompt: function (message: string): string {
        throw new MethodNotImplementedError()
      },
    },
    location: {
      toString: function (): Promise<string> {
        throw new MethodNotImplementedError()
      },
      replace: (url: string) => {
        //
      },
    },
    window: {
      HTMLElement: undefined,
      SVGElement: undefined,
      SVGSVGElement: undefined,
      Text: undefined,
      BroadcastChannel: globalThis.BroadcastChannel,
      documentPictureInPicture: undefined,
      localStorage: globalThis.localStorage,
      sessionStorage: globalThis.sessionStorage,
      AudioContext: globalThis.AudioContext,
      OscillatorNode: globalThis.OscillatorNode,
      MediaStreamAudioSourceNode: globalThis.MediaStreamAudioSourceNode,
      RTCPeerConnection: globalThis.RTCPeerConnection,
      AnalyserNode: globalThis.AnalyserNode,
      GainNode: globalThis.GainNode,
      DelayNode: globalThis.DelayNode,
      ImageCapture: globalThis.ImageCapture,
      CompressionStream: globalThis.CompressionStream,
      DecompressionStream: globalThis.DecompressionStream,
      ReadableStream: globalThis.ReadableStream,
      Notification: globalThis.Notification,
      Image: globalThis.Image,
      Audio: globalThis.Audio,
      OffscreenCanvas: globalThis.OffscreenCanvas,
      WebSocket: globalThis.WebSocket,
      DOMParser: globalThis.DOMParser,
      open: function (url: string, target: string, features: string): Window {
        throw new MethodNotImplementedError()
      },
      getComputedStyle: function (element: Element): CSSStyleDeclaration {
        throw new MethodNotImplementedError()
      },
      setTimeout: function (callback: () => any, ms: number) {
        return globalThis.setTimeout(callback, ms)
      },
      setInterval: function (callback: () => any, ms: number) {
        return globalThis.setInterval(callback, ms)
      },
      clearTimeout: function (timer: any): void {
        return globalThis.clearTimeout(timer)
      },
      clearInterval: function (timer: any): void {
        return globalThis.clearInterval(timer)
      },
      nextTick: function (callback: () => any) {
        return setTimeout(callback, 0)
      },
      addEventListener: function <K extends keyof WindowEventMap>(
        type: K,
        listener: (this: Window, ev: WindowEventMap[K]) => any,
        options?: boolean | AddEventListenerOptions
      ): void {
        return globalThis.addEventListener(type, listener, options)
      },
      removeEventListener: function <K extends keyof WindowEventMap>(
        type: K,
        listener: (this: Window, ev: WindowEventMap[K]) => any,
        options?: boolean | EventListenerOptions
      ): void {
        return globalThis.removeEventListener(type, listener, options)
      },
    },
    navigator: {
      share: function (data: ShareData): Promise<void> {
        throw new MethodNotImplementedError()
      },
    },
    layout: {
      reflectTreeTrait: function (
        system: System,
        parentTrait: LayoutNode,
        tree: Tree<Tag>[],
        expandChild: (path: number[]) => Tag[]
      ): void {
        throw new MethodNotImplementedError()
      },
    },
    history: {
      pushState: function (data: any, title: string, url: string): void {
        throw new MethodNotImplementedError()
      },
      replaceState: function (data: any, title: string, url: string): void {
        throw new MethodNotImplementedError()
      },
    },
    theme: {
      setTheme: function (theme: Theme): Promise<void> {
        throw new MethodNotImplementedError()
      },
    },
    crypto: {
      generateKey: function (
        algorithm: AlgorithmIdentifier,
        extractable: boolean,
        keyUsages: string[]
      ): Promise<CryptoKey | CryptoKeyPair> {
        throw new MethodNotImplementedError()
      },
      exportKey: function <T extends KeyFormat>(
        format: T,
        key: CryptoKey
      ): Promise<ArrayBuffer | JsonWebKey> {
        throw new MethodNotImplementedError()
      },
      importKey: function <T extends KeyFormat>(
        format: T,
        keyData: T extends 'jwk' ? JsonWebKey : BufferSource,
        algorithm:
          | AlgorithmIdentifier
          | RsaHashedImportParams
          | EcKeyImportParams
          | HmacImportParams
          | AesKeyAlgorithm,
        extractable: boolean,
        keyUsages: ReadonlyArray<KeyUsage>
      ): Promise<CryptoKey> {
        throw new MethodNotImplementedError()
      },
      encrypt: function (
        algorithm: AlgorithmIdentifier,
        key: CryptoKey,
        data: ArrayBuffer
      ): Promise<ArrayBuffer> {
        throw new MethodNotImplementedError()
      },
      decrypt: function (
        algorithm: AlgorithmIdentifier,
        key: CryptoKey,
        data: ArrayBuffer
      ): Promise<ArrayBuffer> {
        throw new MethodNotImplementedError()
      },
      sign: function (
        algorithm: AlgorithmIdentifier,
        key: CryptoKey,
        data: ArrayBuffer
      ): Promise<ArrayBuffer> {
        throw new MethodNotImplementedError()
      },
      verify: function (
        algorithm: AlgorithmIdentifier,
        key: CryptoKey,
        signature: BufferSource,
        data: BufferSource
      ): Promise<boolean> {
        throw new MethodNotImplementedError()
      },
    },
  }

  return api
}
