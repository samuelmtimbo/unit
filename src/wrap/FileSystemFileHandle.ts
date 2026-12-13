import { $ } from '../Class/$'
import { System } from '../system'
import {
  FSH
} from '../types/interface/FSH'

export function wrapFileSystemFileHandle(
  handle: FileSystemFileHandle,
  system: System
): FSH & $ {
  const handle_ = new (class FileSystemFileHandle_ extends $ implements FSH {
    __: string[] = ['FSH']

    getFile(): Promise<File> {
      return handle.getFile()
    }

    createWritable(
      options?: FileSystemCreateWritableOptions
    ): Promise<FileSystemWritableFileStream> {
      return handle.createWritable(options)
    }

    isSameEntry(other: FileSystemHandle): Promise<boolean> {
      return handle.isSameEntry(other)
    }
  })(system)

  return handle_
}
