export interface RawStackmatState {
  time_milli: number
  unit: number
  on: boolean
  greenLight: boolean
  leftHand: boolean
  rightHand: boolean
  running: boolean
  unknownRunning: boolean
  signalHeader: string
  noise: number
  power: number
}

export interface CstimerStackmatEnv {
  $: { noop: () => void; now: () => number }
  kernel: { getProp: (key: string) => unknown }
  DEBUG: boolean
  STACKMAT_MIC: string
}

export interface CstimerStackmat {
  init(timer: string, deviceId?: string, force?: boolean): Promise<void>
  stop(): void
  updateInputDevices(): Promise<Array<[string, string]>>
  setCallBack(fn: (state: RawStackmatState) => void): void
}

export function createCstimerStackmat(env: CstimerStackmatEnv): CstimerStackmat
