import { connectGanTimer, GanTimerState, type GanTimerEvent } from 'smartcube-web-bluetooth'
import { ganTimerAction } from '@/features/bluetooth-timer/lib/ganTimerAction'
import { TimerStatus } from '@/features/timer/model/enums'
import {
  crc16CcittFalse,
  ganTimerPacket,
  GAN_TIMER_SERVICE,
  installFakeGanTimer,
  STATE,
  uninstallBluetooth
} from './fixtures/ganTimer'

const time = (asTimestamp: number) =>
  ({ minutes: 0, seconds: 0, milliseconds: 0, asTimestamp, toString: () => '' }) as GanTimerEvent['recordedTime']

describe('GAN timer packets', () => {
  it('signs packets with CRC-16/CCITT-FALSE', () => {
    expect(crc16CcittFalse(new TextEncoder().encode('123456789'))).toBe(0x29b1)
  })

  it('uses the state numbers the library and csTimer agree on', () => {
    expect(GanTimerState.DISCONNECT).toBe(STATE.DISCONNECT)
    expect(GanTimerState.GET_SET).toBe(STATE.GET_SET)
    expect(GanTimerState.HANDS_OFF).toBe(STATE.HANDS_OFF)
    expect(GanTimerState.RUNNING).toBe(STATE.RUNNING)
    expect(GanTimerState.STOPPED).toBe(STATE.STOPPED)
    expect(GanTimerState.IDLE).toBe(STATE.IDLE)
    expect(GanTimerState.HANDS_ON).toBe(STATE.HANDS_ON)
    expect(GanTimerState.FINISHED).toBe(STATE.FINISHED)
  })
})

describe('connectGanTimer against a simulated timer', () => {
  afterEach(uninstallBluetooth)

  it('asks for GAN devices with the timer service and subscribes to the state characteristic', async () => {
    const fake = installFakeGanTimer()
    const conn = await connectGanTimer()

    const filter = fake.requestDevice.mock.calls[0][0]
    expect(filter.filters).toEqual([{ namePrefix: 'GAN' }, { namePrefix: 'gan' }, { namePrefix: 'Gan' }])
    expect(filter.optionalServices).toEqual([GAN_TIMER_SERVICE])
    expect(fake.state.startNotifications).toHaveBeenCalled()
    conn.disconnect()
  })

  it('decodes every state and the stopped time from raw bytes', async () => {
    const fake = installFakeGanTimer()
    const conn = await connectGanTimer()
    const events: GanTimerEvent[] = []
    conn.events$.subscribe((e) => events.push(e))

    fake.send(STATE.HANDS_ON)
    fake.send(STATE.GET_SET)
    fake.send(STATE.RUNNING)
    fake.send(STATE.STOPPED, { min: 1, sec: 2, ms: 345 })
    fake.send(STATE.FINISHED)
    fake.send(STATE.IDLE)

    expect(events.map((e) => e.state)).toEqual([
      STATE.HANDS_ON,
      STATE.GET_SET,
      STATE.RUNNING,
      STATE.STOPPED,
      STATE.FINISHED,
      STATE.IDLE
    ])
    expect(events[3].recordedTime?.asTimestamp).toBe(62345)
    expect(events[2].recordedTime).toBeUndefined()
    conn.disconnect()
  })

  it('reads milliseconds as little endian', async () => {
    const fake = installFakeGanTimer()
    const conn = await connectGanTimer()
    const events: GanTimerEvent[] = []
    conn.events$.subscribe((e) => events.push(e))

    fake.send(STATE.STOPPED, { min: 0, sec: 9, ms: 999 })

    expect(events[0].recordedTime?.asTimestamp).toBe(9999)
    conn.disconnect()
  })

  it('errors the stream on a packet with a bad checksum', async () => {
    const fake = installFakeGanTimer()
    const conn = await connectGanTimer()
    const error = vi.fn()
    conn.events$.subscribe({ error })

    const bad = ganTimerPacket(STATE.RUNNING)
    bad[bad.length - 1] ^= 0xff
    fake.sendRaw(bad)

    expect(error).toHaveBeenCalled()
    conn.disconnect()
  })

  it('emits DISCONNECT when the timer turns off', async () => {
    const fake = installFakeGanTimer()
    const conn = await connectGanTimer()
    const states: number[] = []
    const complete = vi.fn()
    conn.events$.subscribe({ next: (e) => states.push(e.state), complete })

    fake.powerOff()
    await Promise.resolve()
    await Promise.resolve()

    expect(states).toEqual([STATE.DISCONNECT])
    expect(complete).toHaveBeenCalled()
  })
})

describe('ganTimerAction', () => {
  const ev = (state: GanTimerState, recordedTime?: GanTimerEvent['recordedTime']): GanTimerEvent => ({
    state,
    recordedTime
  })

  it('maps preparation states while not running', () => {
    expect(ganTimerAction(ev(GanTimerState.HANDS_ON), false)).toEqual({ type: 'status', status: TimerStatus.HOLDING })
    expect(ganTimerAction(ev(GanTimerState.GET_SET), false)).toEqual({ type: 'status', status: TimerStatus.READY })
    expect(ganTimerAction(ev(GanTimerState.HANDS_OFF), false)).toEqual({ type: 'status', status: TimerStatus.IDLE })
    expect(ganTimerAction(ev(GanTimerState.DISCONNECT), false)).toEqual({ type: 'status', status: TimerStatus.IDLE })
  })

  it('starts on RUNNING and resets the display on IDLE', () => {
    expect(ganTimerAction(ev(GanTimerState.RUNNING), false)).toEqual({ type: 'start' })
    expect(ganTimerAction(ev(GanTimerState.IDLE), false)).toEqual({ type: 'reset' })
  })

  it('ignores a stop it never saw start and the FINISHED echo', () => {
    expect(ganTimerAction(ev(GanTimerState.STOPPED, time(9000)), false)).toEqual({ type: 'ignore' })
    expect(ganTimerAction(ev(GanTimerState.FINISHED), false)).toEqual({ type: 'ignore' })
    expect(ganTimerAction(ev(GanTimerState.FINISHED), true)).toEqual({ type: 'ignore' })
  })

  it('finishes with the time the timer recorded', () => {
    expect(ganTimerAction(ev(GanTimerState.STOPPED, time(12345)), true)).toEqual({ type: 'finish', timeMs: 12345 })
  })

  it('cancels when a stop has no usable time', () => {
    expect(ganTimerAction(ev(GanTimerState.STOPPED), true)).toEqual({ type: 'cancel' })
    expect(ganTimerAction(ev(GanTimerState.STOPPED, time(0)), true)).toEqual({ type: 'cancel' })
    expect(ganTimerAction(ev(GanTimerState.STOPPED, time(Number.NaN)), true)).toEqual({ type: 'cancel' })
  })

  it('cancels a running solve on reset or disconnect', () => {
    expect(ganTimerAction(ev(GanTimerState.IDLE), true)).toEqual({ type: 'cancel' })
    expect(ganTimerAction(ev(GanTimerState.DISCONNECT), true)).toEqual({ type: 'cancel' })
  })

  it('ignores pad noise and repeated RUNNING while running', () => {
    for (const state of [
      GanTimerState.HANDS_ON,
      GanTimerState.HANDS_OFF,
      GanTimerState.GET_SET,
      GanTimerState.RUNNING
    ]) {
      expect(ganTimerAction(ev(state), true)).toEqual({ type: 'ignore' })
    }
  })

  it('ignores unknown state bytes', () => {
    expect(ganTimerAction(ev(42 as GanTimerState), false)).toEqual({ type: 'ignore' })
    expect(ganTimerAction(ev(42 as GanTimerState), true)).toEqual({ type: 'ignore' })
  })
})
