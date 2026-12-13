export type FileSystemPermissionMode = 'read' | 'readwrite'

export interface FileSystemHandlePermissionDescriptor {
  mode?: FileSystemPermissionMode
}

export interface FSH {
  getFile(): Promise<File>
  createWritable(
    options?: FileSystemCreateWritableOptions
  ): Promise<FileSystemWritableFileStream>
  isSameEntry(other: FileSystemHandle): Promise<boolean>
}
