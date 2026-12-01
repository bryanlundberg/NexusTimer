import { create } from 'zustand'
import type { GanTimerConnection } from 'smartcube-web-bluetooth'

export type BluetoothTimerStatus = 'idle' | 'connecting' | 'connected' | 'error'
export type BluetoothTimerConnectResult = 'connected' | 'cancelled' | 'error'

type Subscription = ReturnType<GanTimerConnection['events$']['subscribe']>

export const loadBluetoothTimerModule = () => import('smartcube-web-bluetooth')

let subscription: Subscription | null = null
let attempt = 0

const teardownSubscription = () => {
  subscription?.unsubscribe()
  subscription = null
}

const closeConnection = (connection: GanTimerConnection | null) => {
  if (!connection) return
  try {
    void Promise.resolve(connection.disconnect()).catch(() => {})
  } catch {}
}

const isPickerCancelled = (error: unknown) =>
  error instanceof DOMException && error.name === 'NotFoundError' && /cancel/i.test(error.message)

interface BluetoothTimerState {
  status: BluetoothTimerStatus
  connection: GanTimerConnection | null
  lostConnection: boolean
  connect: () => Promise<BluetoothTimerConnectResult>
  disconnect: () => void
}

export const useBluetoothTimerStore = create<BluetoothTimerState>((set, get) => ({
  status: 'idle',
  connection: null,
  lostConnection: false,

  connect: async () => {
    const current = get()
    if (current.status === 'connected' && current.connection) return 'connected'
    if (current.status === 'connecting') return 'cancelled'

    const id = ++attempt
    const isCurrent = () => id === attempt && get().status === 'connecting'
    set({ status: 'connecting', lostConnection: false })
    try {
      const { connectGanTimer, GanTimerState } = await loadBluetoothTimerModule()
      const connection = await connectGanTimer()

      if (!isCurrent()) {
        closeConnection(connection)
        return 'cancelled'
      }

      teardownSubscription()
      subscription = connection.events$.subscribe({
        next: (event) => {
          if (event.state !== GanTimerState.DISCONNECT) return
          teardownSubscription()
          if (get().connection === connection) set({ status: 'idle', connection: null })
        },
        error: () => {
          teardownSubscription()
          closeConnection(connection)
          if (get().connection === connection) set({ status: 'error', connection: null, lostConnection: true })
        }
      })

      set({ status: 'connected', connection })
      return 'connected'
    } catch (error) {
      if (!isCurrent()) return 'cancelled'
      if (isPickerCancelled(error)) {
        set({ status: 'idle', connection: null })
        return 'cancelled'
      }
      set({ status: 'error', connection: null })
      return 'error'
    }
  },

  disconnect: () => {
    attempt++
    const { connection } = get()
    teardownSubscription()
    set({ status: 'idle', connection: null, lostConnection: false })
    closeConnection(connection)
  }
}))
