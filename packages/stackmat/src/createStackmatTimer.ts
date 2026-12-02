import { isStackmatSupported, StackmatUnsupportedError } from './support'
import type { StackmatState, StackmatTimer, StackmatTimerOptions } from './types'
import type { CstimerStackmat, RawStackmatState } from './vendor/stackmat'

export const IDLE_STACKMAT_STATE: StackmatState = {
  timeMs: 0,
  running: false,
  leftHand: false,
  rightHand: false,
  greenLight: false,
  connected: false,
  signalHeader: 'I',
  noise: 1
}

const toState = (raw: RawStackmatState): StackmatState => ({
  timeMs: raw.time_milli,
  running: raw.running,
  leftHand: raw.leftHand,
  rightHand: raw.rightHand,
  greenLight: raw.greenLight,
  connected: raw.on,
  signalHeader: raw.signalHeader,
  noise: raw.noise
})

export function createStackmatTimer(options: StackmatTimerOptions = {}): StackmatTimer {
  const listeners = new Set<(state: StackmatState) => void>()
  let driver: Promise<CstimerStackmat> | null = null
  let generation = 0
  let connected = false

  const load = () =>
    (driver ??= import('./vendor/stackmat').then(({ createCstimerStackmat }) => {
      const created = createCstimerStackmat({
        $: { noop: () => {}, now: () => Date.now() },
        kernel: { getProp: (key) => (key === 'stkHead' ? (options.useSignalHeader ?? false) : undefined) },
        DEBUG: options.debug ?? false,
        STACKMAT_MIC: 'microphone'
      })
      created.setCallBack((raw) => {
        const state = toState(raw)
        listeners.forEach((listener) => listener(state))
      })
      return created
    }))

  return {
    async connect() {
      if (connected) return
      if (!isStackmatSupported()) throw new StackmatUnsupportedError()
      const id = ++generation
      const stackmat = await load()
      if (id !== generation) return
      await stackmat.init(options.protocol === 'moyu' ? 'm' : 's', options.deviceId, true)
      if (id !== generation) stackmat.stop()
      else connected = true
    },

    async disconnect() {
      generation++
      connected = false
      if (!driver) return
      const stackmat = await driver
      stackmat.stop()
    },

    onState(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },

    async listInputDevices() {
      const stackmat = await load()
      const devices = await stackmat.updateInputDevices()
      return devices.map(([deviceId, label]) => ({ deviceId, label }))
    }
  }
}
