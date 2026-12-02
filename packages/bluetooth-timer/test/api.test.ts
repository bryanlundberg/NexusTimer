import { describe, expect, it } from 'vitest'
import { interpretTimerEvent, isBluetoothSupported, normalizeMac, type TimerState } from '../src'
import { installFakeGanTimer, uninstallBluetooth } from '../src/testing'

describe('interpretTimerEvent', () => {
  it('maps the idle states like cstimer bttimer.js', () => {
    expect(interpretTimerEvent({ state: 'handsOn' }, false)).toEqual({ type: 'holding' })
    expect(interpretTimerEvent({ state: 'getSet' }, false)).toEqual({ type: 'ready' })
    expect(interpretTimerEvent({ state: 'handsOff' }, false)).toEqual({ type: 'idle' })
    expect(interpretTimerEvent({ state: 'disconnected' }, false)).toEqual({ type: 'idle' })
    expect(interpretTimerEvent({ state: 'idle' }, false)).toEqual({ type: 'reset' })
    expect(interpretTimerEvent({ state: 'reset' }, false)).toEqual({ type: 'reset' })
    expect(interpretTimerEvent({ state: 'stopped', time: 5000 }, false)).toEqual({ type: 'ignore' })
    expect(interpretTimerEvent({ state: 'finished' }, false)).toEqual({ type: 'ignore' })
    expect(interpretTimerEvent({ state: 'inspection' }, false)).toEqual({ type: 'ignore' })
  })

  it('starts from the time the timer already counted', () => {
    expect(interpretTimerEvent({ state: 'running' }, false)).toEqual({ type: 'start', elapsedMs: 0 })
    expect(interpretTimerEvent({ state: 'running', time: 0 }, false)).toEqual({ type: 'start', elapsedMs: 0 })
    expect(interpretTimerEvent({ state: 'running', time: 340 }, false)).toEqual({ type: 'start', elapsedMs: 340 })
    expect(interpretTimerEvent({ state: 'running', time: NaN }, false)).toEqual({ type: 'start', elapsedMs: 0 })
    expect(interpretTimerEvent({ state: 'running', time: -5 }, false)).toEqual({ type: 'start', elapsedMs: 0 })
  })

  it('finishes only on a stop with a real time while running', () => {
    expect(interpretTimerEvent({ state: 'stopped', time: 8765 }, true)).toEqual({ type: 'finish', timeMs: 8765 })
    expect(interpretTimerEvent({ state: 'stopped', time: 0 }, true)).toEqual({ type: 'ignore' })
    expect(interpretTimerEvent({ state: 'stopped' }, true)).toEqual({ type: 'ignore' })
    expect(interpretTimerEvent({ state: 'stopped', time: Infinity }, true)).toEqual({ type: 'ignore' })
  })

  it('cancels a running solve on reset or disconnect and ignores the rest', () => {
    expect(interpretTimerEvent({ state: 'idle' }, true)).toEqual({ type: 'cancel' })
    expect(interpretTimerEvent({ state: 'reset' }, true)).toEqual({ type: 'cancel' })
    expect(interpretTimerEvent({ state: 'disconnected' }, true)).toEqual({ type: 'cancel' })
    const others: TimerState[] = ['handsOn', 'handsOff', 'getSet', 'running', 'finished', 'inspection']
    for (const state of others) expect(interpretTimerEvent({ state }, true)).toEqual({ type: 'ignore' })
  })
})

describe('normalizeMac', () => {
  it('accepts colon or dash separated MACs in any case', () => {
    expect(normalizeMac('cc:a1:00:00:ab:12')).toBe('CC:A1:00:00:AB:12')
    expect(normalizeMac(' cc-a1-00-00-ab-12 ')).toBe('CC:A1:00:00:AB:12')
  })

  it('rejects anything else', () => {
    for (const value of [null, undefined, '', 'not a mac', 'CC:A1:00:00:AB', 'CC:A1:00:00:AB:1G']) {
      expect(normalizeMac(value)).toBeNull()
    }
  })
})

describe('isBluetoothSupported', () => {
  it('follows navigator.bluetooth', () => {
    uninstallBluetooth()
    expect(isBluetoothSupported()).toBe(false)
    installFakeGanTimer()
    expect(isBluetoothSupported()).toBe(true)
    uninstallBluetooth()
  })
})
