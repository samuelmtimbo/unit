import { Spec } from '../..'
import {
  UnitDestroyData,
  UnitGetAllInputDataData,
  UnitGetAllPinDataData,
  UnitGetAllRefInputDataData,
  UnitGetPinDataData,
  UnitGetSpecData,
  UnitGetUnitBundleSpecData,
  UnitHasPinData,
  UnitPauseData,
  UnitPlayData,
  UnitPullInputData,
  UnitPushData,
  UnitRemovePinDataData,
  UnitResetData,
  UnitRestoreData,
  UnitSetPinDataData,
  UnitTakeErrData,
  UnitTakeInputData,
} from '../../../Class/Unit/interface'
import { Memory } from '../../../Class/Unit/Memory'
import { Callback } from '../../Callback'
import { Dict } from '../../Dict'
import { GlobalRefSpec } from '../../GlobalRefSpec'
import { IO } from '../../IO'
import { UnitBundleSpec } from '../../UnitBundleSpec'
import { Unlisten } from '../../Unlisten'

export const U_METHOD_GET = [
  'getSpec',
  'getPinData',
  'getAllPinData',
  'getAllInputData',
  'getAllRefInputData',
  'getInputData',
  'getRefInputData',
  'setPinData',
  'removePinData',
  'snapshot',
]
export const U_METHOD_CALL = [
  'call',
  'play',
  'pause',
  'push',
  'pullInput',
  'takeInput',
  'takeErr',
  'renamePin',
  'destroy',
  'reset',
]
export const U_METHOD_WATCH = ['watch']
export const U_METHOD_REF = ['refGlobalObj', 'refPin']

export interface $U_G {
  $getSpec(data: UnitGetSpecData, callback: Callback<Spec>): void
  $paused(data: UnitPauseData, callback: Callback<boolean>): void
  $hasPin(data: UnitHasPinData, callback: Callback<boolean>): void
  $getPinData(data: UnitGetPinDataData, callback: (data: any) => void): void
  $getAllPinData(
    data: UnitGetAllPinDataData,
    callback: (data: { input: Dict<any>; output: Dict<any> }) => void
  ): void
  $getAllInputData(
    {}: UnitGetAllInputDataData,
    callback: (data: Dict<any>) => void
  ): void
  $getAllRefInputData(
    {}: UnitGetAllRefInputDataData,
    callback: (data: Dict<GlobalRefSpec>) => void
  ): void
  $getUnitBundleSpec(
    {}: UnitGetUnitBundleSpecData,
    callback: (data: UnitBundleSpec) => void
  ): void
  $snapshot(data: {}, callback: (state: Memory) => void): void
}

export interface $U_C {
  $play(data: UnitPlayData, callback: Callback, id?: string): void
  $pause(data: UnitPauseData, callback: Callback, id?: string): void
  $push(data: UnitPushData, callback: Callback, id?: string): void
  $pullInput(data: UnitPullInputData, callback: Callback, id?: string): void
  $takeInput(data: UnitTakeInputData, callback: Callback, id?: string): void
  $takeErr(data: UnitTakeErrData, callback: Callback, id?: string): void
  $setPinData(data: UnitSetPinDataData, callback: Callback, id?: string): void
  $removePinData(
    data: UnitRemovePinDataData,
    callback: Callback,
    id?: string,
  ): void
  $reset(data: UnitResetData, callback: Callback, id?: string): void
  $restore(data: UnitRestoreData, callback: Callback, id?: string): void
  $destroy(data: UnitDestroyData, callback: Callback, id?: string): void
}

export interface $U_W {
  $watch(data: { events: string[] }, callback: (moment: any) => void): Unlisten
}

export interface $U_R {
  $refPin(data: { type: IO; pinId: string; __: string[] }): any
  $refGlobalObj(data: { globalId: string; __: string[] }): any
}

export interface $U extends $U_G, $U_C, $U_W, $U_R {}
