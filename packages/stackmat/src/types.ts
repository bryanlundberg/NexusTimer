export type StackmatProtocol = 'stackmat' | 'moyu'

export interface StackmatState {
  timeMs: number
  running: boolean
  leftHand: boolean
  rightHand: boolean
  greenLight: boolean
  connected: boolean
  signalHeader: string
  noise: number
}

export interface StackmatInputDevice {
  deviceId: string
  label: string
}

export interface StackmatTimerOptions {
  protocol?: StackmatProtocol
  deviceId?: string
  useSignalHeader?: boolean
  debug?: boolean
}

export interface StackmatTimer {
  connect(): Promise<void>
  disconnect(): Promise<void>
  onState(listener: (state: StackmatState) => void): () => void
  listInputDevices(): Promise<StackmatInputDevice[]>
}
