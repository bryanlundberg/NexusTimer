export { createBluetoothTimer } from './createBluetoothTimer'
export { BluetoothUnavailableError, ConnectCancelledError } from './errors'
export { interpretTimerEvent } from './interpretTimerEvent'
export { normalizeMac } from './mac'
export { isBluetoothSupported } from './support'
export type {
  BluetoothTimer,
  BluetoothTimerOptions,
  MacProvider,
  MacRequest,
  TimerAction,
  TimerEvent,
  TimerState
} from './types'
