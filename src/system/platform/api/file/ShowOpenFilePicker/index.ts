import { IFilePickerOpt } from '../../../../../API'
import { $ } from '../../../../../Class/$'
import { Functional } from '../../../../../Class/Functional'
import { Done } from '../../../../../Class/Functional/Done'
import { Fail } from '../../../../../Class/Functional/Fail'
import { apiNotSupportedError } from '../../../../../exception/APINotImplementedError'
import { System } from '../../../../../system'
import { FSH } from '../../../../../types/interface/FSH'
import { wrapFileSystemFileHandle } from '../../../../../wrap/FileSystemFileHandle'
import { ID_SHOW_OPEN_FILE_PICKER } from '../../../../_ids'

export type I = {
  opt: IFilePickerOpt
}

export type O = {
  files: (FSH & $)[]
}

export default class ShowOpenFilePicker extends Functional<I, O> {
  constructor(system: System) {
    super(
      {
        i: ['opt'],
        o: ['files'],
      },
      {
        output: {
          files: {
            ref: true,
          },
        },
      },
      system,
      ID_SHOW_OPEN_FILE_PICKER
    )
  }

  async f({ opt }: I, done: Done<O>, fail: Fail): Promise<void> {
    const {
      api: {
        file: { isOpenFilePickerSupported, showOpenFilePicker },
      },
    } = this.__system

    if (!isOpenFilePickerSupported()) {
      fail(apiNotSupportedError('Open File Picker'))

      return
    }

    let handles: FileSystemFileHandle[]

    try {
      handles = await showOpenFilePicker(opt)
    } catch (err) {
      fail(err.message)

      return
    }

    const files = handles.map((handle) =>
      wrapFileSystemFileHandle(handle, this.__system)
    )

    done({ files })
  }
}
