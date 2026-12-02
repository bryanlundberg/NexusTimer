import { installAes128 } from './aes128'
import { createBtDeviceGroup } from './bluetooth'
import type { CstimerDeviceGroup, CstimerEnv } from './env'
import { registerGanTimer } from './gantimer'
import { registerQiyiTimer } from './qiyitimer'

export type { CstimerDeviceGroup, CstimerGiikerUtil, RawTimerEvent } from './env'

export function createCstimerTimerGroup(giikerutil: CstimerEnv['giikerutil'], debug: boolean): CstimerDeviceGroup {
  const $ = { noop: () => {}, isArray: Array.isArray, now: () => Date.now() }
  installAes128($)
  const env: CstimerEnv = { $, giikerutil, DEBUG: debug }
  const group = createBtDeviceGroup(env)
  registerGanTimer(env, group)
  registerQiyiTimer(env, group)
  return group
}
