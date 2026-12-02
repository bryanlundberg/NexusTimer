import type { TimerAction, TimerEvent } from './types'

const IGNORE: TimerAction = { type: 'ignore' }

const positiveTime = (value: number | undefined): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0

export function interpretTimerEvent(event: TimerEvent, running: boolean): TimerAction {
  if (running) {
    switch (event.state) {
      case 'stopped':
        return positiveTime(event.time) ? { type: 'finish', timeMs: event.time } : IGNORE
      case 'idle':
      case 'reset':
      case 'disconnected':
        return { type: 'cancel' }
      default:
        return IGNORE
    }
  }

  switch (event.state) {
    case 'handsOn':
      return { type: 'holding' }
    case 'getSet':
      return { type: 'ready' }
    case 'handsOff':
    case 'disconnected':
      return { type: 'idle' }
    case 'running':
      return { type: 'start', elapsedMs: positiveTime(event.time) ? event.time : 0 }
    case 'idle':
    case 'reset':
      return { type: 'reset' }
    default:
      return IGNORE
  }
}
