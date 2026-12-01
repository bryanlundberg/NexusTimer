import { GanTimerState, type GanTimerEvent } from 'smartcube-web-bluetooth'
import { TimerStatus } from '@/features/timer/model/enums'

export type BluetoothTimerAction =
  | { type: 'status'; status: TimerStatus.IDLE | TimerStatus.HOLDING | TimerStatus.READY }
  | { type: 'start' }
  | { type: 'finish'; timeMs: number }
  | { type: 'reset' }
  | { type: 'cancel' }
  | { type: 'ignore' }

const IGNORE: BluetoothTimerAction = { type: 'ignore' }

export function ganTimerAction(event: GanTimerEvent, running: boolean): BluetoothTimerAction {
  if (running) {
    switch (event.state) {
      case GanTimerState.STOPPED: {
        const timeMs = event.recordedTime?.asTimestamp
        return typeof timeMs === 'number' && Number.isFinite(timeMs) && timeMs > 0
          ? { type: 'finish', timeMs }
          : { type: 'cancel' }
      }
      case GanTimerState.IDLE:
      case GanTimerState.DISCONNECT:
        return { type: 'cancel' }
      default:
        return IGNORE
    }
  }

  switch (event.state) {
    case GanTimerState.HANDS_ON:
      return { type: 'status', status: TimerStatus.HOLDING }
    case GanTimerState.GET_SET:
      return { type: 'status', status: TimerStatus.READY }
    case GanTimerState.HANDS_OFF:
    case GanTimerState.DISCONNECT:
      return { type: 'status', status: TimerStatus.IDLE }
    case GanTimerState.RUNNING:
      return { type: 'start' }
    case GanTimerState.IDLE:
      return { type: 'reset' }
    default:
      return IGNORE
  }
}
