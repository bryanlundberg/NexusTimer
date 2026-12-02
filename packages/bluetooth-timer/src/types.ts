export type TimerState =
  | 'disconnected'
  | 'getSet'
  | 'handsOff'
  | 'running'
  | 'stopped'
  | 'idle'
  | 'handsOn'
  | 'finished'
  | 'inspection'
  | 'reset'

export interface TimerEvent {
  state: TimerState
  time?: number
  inspectionTime?: number
}

export interface MacRequest {
  deviceName: string
  suggestedMac: string | null
}

export type MacProvider = (request: MacRequest) => Promise<string | null>

export interface BluetoothTimerOptions {
  requestMac: MacProvider
  debug?: boolean
}

export interface BluetoothTimer {
  connect(): Promise<void>
  disconnect(): Promise<void>
  onEvent(listener: (event: TimerEvent) => void): () => void
  onDisconnect(listener: () => void): () => void
}

export type TimerAction =
  | { type: 'holding' }
  | { type: 'ready' }
  | { type: 'idle' }
  | { type: 'start'; elapsedMs: number }
  | { type: 'finish'; timeMs: number }
  | { type: 'reset' }
  | { type: 'cancel' }
  | { type: 'ignore' }
