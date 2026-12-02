import { BluetoothUnavailableError, ConnectCancelledError, isPickerDismissed } from './errors'
import { toTimerEvent } from './events'
import { createMacResolver } from './mac'
import type { BluetoothTimer, BluetoothTimerOptions, TimerEvent } from './types'
import type { CstimerDeviceGroup, CstimerGiikerUtil } from './vendor'

type BluetoothWithAvailability = { getAvailability?: () => Promise<boolean> }

async function checkAvailability(): Promise<void> {
  const bluetooth = (navigator as Navigator & { bluetooth?: BluetoothWithAvailability }).bluetooth
  if (!bluetooth) throw new BluetoothUnavailableError()
  const available = bluetooth.getAvailability ? await bluetooth.getAvailability() : true
  if (!available) throw new BluetoothUnavailableError()
}

export function createBluetoothTimer(options: BluetoothTimerOptions): BluetoothTimer {
  const eventListeners = new Set<(event: TimerEvent) => void>()
  const disconnectListeners = new Set<() => void>()
  const giikerutil: CstimerGiikerUtil = {
    log: (...args) => {
      if (options.debug) console.debug(...args)
    },
    chkAvail: checkAvailability,
    reqMacAddr: createMacResolver(options.requestMac)
  }
  let group: Promise<CstimerDeviceGroup> | null = null

  const load = () =>
    (group ??= import('./vendor').then(({ createCstimerTimerGroup }) => {
      const created = createCstimerTimerGroup(giikerutil, options.debug ?? false)
      created.setCallback((raw) => {
        const event = toTimerEvent(raw)
        if (event) eventListeners.forEach((listener) => listener(event))
      })
      created.setEventCallback((info) => {
        if (info === 'disconnect') disconnectListeners.forEach((listener) => listener())
      })
      return created
    }))

  return {
    async connect() {
      const timers = await load()
      await timers.stop()
      try {
        await timers.init()
      } catch (error) {
        await timers.stop().catch(() => {})
        throw isPickerDismissed(error) ? new ConnectCancelledError('picker') : error
      }
    },

    async disconnect() {
      if (!group) return
      const timers = await group
      await timers.stop().catch(() => {})
    },

    onEvent(listener) {
      eventListeners.add(listener)
      return () => eventListeners.delete(listener)
    },

    onDisconnect(listener) {
      disconnectListeners.add(listener)
      return () => disconnectListeners.delete(listener)
    }
  }
}
