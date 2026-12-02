import { create } from 'zustand'
import {
  BluetoothUnavailableError,
  ConnectCancelledError,
  createBluetoothTimer,
  normalizeMac,
  type MacRequest,
  type TimerEvent
} from '@nexustimer/bluetooth-timer'

export type BluetoothTimerStatus = 'idle' | 'connecting' | 'connected' | 'error'
export type BluetoothTimerConnectResult = 'connected' | 'cancelled' | 'unavailable' | 'error'

type EventListener = (event: TimerEvent) => void

const MAC_STORAGE_PREFIX = 'nexus-bttimer-mac:'

const listeners = new Set<EventListener>()
let attempt = 0
let inFlight: Promise<unknown> | null = null
let macResolver: ((mac: string | null) => void) | null = null

export function subscribeBluetoothTimerEvents(listener: EventListener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function readStoredTimerMac(deviceName: string): string | null {
  try {
    return normalizeMac(localStorage.getItem(MAC_STORAGE_PREFIX + deviceName))
  } catch {
    return null
  }
}

function storeTimerMac(deviceName: string, mac: string): void {
  try {
    localStorage.setItem(MAC_STORAGE_PREFIX + deviceName, mac)
  } catch {}
}

interface BluetoothTimerState {
  status: BluetoothTimerStatus
  lostConnection: boolean
  macRequest: MacRequest | null
  connect: () => Promise<BluetoothTimerConnectResult>
  disconnect: () => void
  provideMac: (mac: string | null) => void
}

export const useBluetoothTimerStore = create<BluetoothTimerState>((set, get) => {
  const releaseMacRequest = (mac: string | null) => {
    const resolve = macResolver
    macResolver = null
    if (get().macRequest) set({ macRequest: null })
    resolve?.(mac)
  }

  const requestMac = (request: MacRequest) =>
    new Promise<string | null>((resolve) => {
      releaseMacRequest(null)
      macResolver = (mac) => {
        if (mac) storeTimerMac(request.deviceName, mac)
        resolve(mac)
      }
      set({
        macRequest: {
          deviceName: request.deviceName,
          suggestedMac: readStoredTimerMac(request.deviceName) ?? request.suggestedMac
        }
      })
    })

  const timer = createBluetoothTimer({ requestMac })

  timer.onEvent((event) => {
    if (get().status !== 'connected') return
    listeners.forEach((listener) => listener(event))
  })

  timer.onDisconnect(() => {
    if (get().status !== 'connected') return
    set({ status: 'idle', lostConnection: true })
  })

  return {
    status: 'idle',
    lostConnection: false,
    macRequest: null,

    connect: async () => {
      const { status } = get()
      if (status === 'connected') return 'connected'
      if (status === 'connecting') return 'cancelled'

      const id = ++attempt
      const isCurrent = () => id === attempt
      set({ status: 'connecting', lostConnection: false })

      if (inFlight) await inFlight.catch(() => {})
      if (!isCurrent()) return 'cancelled'

      const run = timer.connect()
      const settled = run.then(
        async () => {
          if (!isCurrent()) await timer.disconnect()
        },
        () => {}
      )
      inFlight = settled
      try {
        await run
        if (!isCurrent()) {
          await settled
          return 'cancelled'
        }
        set({ status: 'connected', macRequest: null })
        return 'connected'
      } catch (error) {
        if (!isCurrent()) return 'cancelled'
        set({ macRequest: null })
        if (error instanceof ConnectCancelledError) {
          set({ status: 'idle' })
          return 'cancelled'
        }
        set({ status: 'error' })
        return error instanceof BluetoothUnavailableError ? 'unavailable' : 'error'
      } finally {
        if (inFlight === settled) inFlight = null
      }
    },

    disconnect: () => {
      const wasConnected = get().status === 'connected'
      attempt++
      releaseMacRequest(null)
      set({ status: 'idle', lostConnection: false, macRequest: null })
      if (wasConnected) void timer.disconnect()
    },

    provideMac: (mac) => releaseMacRequest(mac ? normalizeMac(mac) : null)
  }
})
