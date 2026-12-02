export interface RawTimerEvent {
  state?: number
  solveTime?: number
  inspectTime?: number
}

export interface CstimerJquery {
  noop: () => void
  isArray: (value: unknown) => boolean
  now: () => number
  [key: string]: unknown
}

export interface CstimerGiikerUtil {
  log: (...args: unknown[]) => void
  chkAvail: () => Promise<void>
  reqMacAddr: (
    forcePrompt: boolean,
    isWrongKey: boolean,
    deviceMac: string | null | undefined,
    defaultMac: string | null | undefined,
    deviceName: string | undefined
  ) => Promise<string>
}

export interface CstimerEnv {
  $: CstimerJquery
  giikerutil: CstimerGiikerUtil
  DEBUG: boolean
}

export interface CstimerDeviceGroup {
  CONST: Record<string, number>
  init(reconnect?: boolean): Promise<unknown>
  stop(isHardwareEvent?: boolean): Promise<void>
  setCallback(fn: (event: RawTimerEvent) => void): void
  setEventCallback(fn: (info: string) => void): void
}
