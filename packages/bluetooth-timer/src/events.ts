import type { TimerEvent, TimerState } from './types'
import type { RawTimerEvent } from './vendor'

export const TIMER_STATES: readonly TimerState[] = [
  'disconnected',
  'getSet',
  'handsOff',
  'running',
  'stopped',
  'idle',
  'handsOn',
  'finished',
  'inspection',
  'reset'
]

export function toTimerEvent(raw: RawTimerEvent): TimerEvent | null {
  const state = raw.state === undefined ? undefined : TIMER_STATES[raw.state]
  if (!state) return null
  const event: TimerEvent = { state }
  if (typeof raw.solveTime === 'number') event.time = raw.solveTime
  if (typeof raw.inspectTime === 'number') event.inspectionTime = raw.inspectTime
  return event
}
