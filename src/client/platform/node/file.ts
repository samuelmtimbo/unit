import * as fs from 'fs/promises'
import * as path from 'path'

export class NodeFileSystemWritableFileStream {
  private filePath: string
  private keepExistingData: boolean
  private chunks: Buffer[] = []

  constructor(filePath: string, keepExistingData = false) {
    this.filePath = filePath
    this.keepExistingData = keepExistingData
  }

  async write(data: any): Promise<void> {
    if (typeof data === 'string') {
      this.chunks.push(Buffer.from(data, 'utf-8'))
    } else if (data instanceof ArrayBuffer) {
      this.chunks.push(Buffer.from(data))
    } else if (ArrayBuffer.isView(data)) {
      this.chunks.push(
        Buffer.from(data.buffer, data.byteOffset, data.byteLength)
      )
    } else if (data instanceof Blob) {
      const arrayBuffer = await data.arrayBuffer()
      this.chunks.push(Buffer.from(arrayBuffer))
    } else if (data && typeof data === 'object' && 'type' in data) {
      // Handle FileSystemWriteChunkType ({ type: 'write' | 'seek' | 'truncate', data, position, size })
      if (data.type === 'write' && data.data !== undefined) {
        await this.write(data.data)
      } else if (data.type === 'truncate' && typeof data.size === 'number') {
        const current = Buffer.concat(this.chunks)
        this.chunks = [current.subarray(0, data.size)]
      }
    } else {
      throw new Error('Unsupported write data type')
    }
  }

  async seek(position: number): Promise<void> {
    // Simplified sequential buffer; for random-access seeking, open a FileHandle via fs.open()
    throw new Error('seek not implemented on buffered stream')
  }

  async truncate(size: number): Promise<void> {
    const current = Buffer.concat(this.chunks)
    this.chunks = [current.subarray(0, size)]
  }

  async close(): Promise<void> {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true })
    const buffer = Buffer.concat(this.chunks)

    if (this.keepExistingData) {
      await fs.appendFile(this.filePath, buffer)
    } else {
      await fs.writeFile(this.filePath, buffer)
    }
  }
}

export class NodeFileSystemFileHandle implements FileSystemHandle {
  readonly kind = 'file' as const
  readonly name: string
  private filePath: string

  constructor(filePath: string) {
    this.filePath = filePath
    this.name = path.basename(filePath)
  }

  async getFile(): Promise<File> {
    const buffer = await fs.readFile(this.filePath)
    const stat = await fs.stat(this.filePath)

    return new File([buffer], this.name, {
      lastModified: stat.mtimeMs,
    })
  }

  async createWritable(
    options?: FileSystemCreateWritableOptions
  ): Promise<FileSystemWritableFileStream> {
    return new NodeFileSystemWritableFileStream(
      this.filePath,
      options?.keepExistingData
    ) as unknown as FileSystemWritableFileStream
  }

  async isSameEntry(other: FileSystemHandle): Promise<boolean> {
    if (other instanceof NodeFileSystemFileHandle) {
      return path.resolve(this.filePath) === path.resolve(other.filePath)
    }
    return false
  }
}
