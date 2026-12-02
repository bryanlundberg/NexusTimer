import { StrictMode, type ReactElement } from 'react'
import { act, render } from '@testing-library/react'
import { installFakeMicrophone, uninstallFakeMicrophone, type FakeMicrophone } from '@nexustimer/stackmat/testing'
import Stackmat from '@/features/timer/ui/stackmat'
import FreePlayStackmatListener from '@/features/free-play-room/ui/free-play-stackmat-listener'
import { TimerStatus } from '@/features/timer/model/enums'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import type { Solve } from '@/entities/solve/model/types'

const save = vi.hoisted(() => vi.fn(async (_ms: number) => {}))

vi.mock('@/features/timer/model/useSolveData', () => ({
  default: () => ({ saveSolveManualMode: save })
}))

const flush = async () => {
  for (let i = 0; i < 10; i++) await Promise.resolve()
}

const timer = () => useTimerStore.getState()

let mic: FakeMicrophone

const send = (timeMs: number, repeat = 1) => act(() => mic.sendTime(timeMs, { repeat }))

const mount = async (ui: ReactElement) => {
  const view = render(ui)
  await act(flush)
  await vi.waitFor(() => expect(mic.listening()).toBe(true))
  return view
}

beforeEach(() => {
  mic = installFakeMicrophone()
  useTimerStore.setState({ isSolving: false, timerStatus: TimerStatus.IDLE, solvingTime: 0, lastSolve: null })
})

afterEach(() => {
  uninstallFakeMicrophone()
})

describe('Stackmat cable mode', () => {
  it('listens to the microphone while mounted and releases it on unmount', async () => {
    const view = await mount(<Stackmat />)

    view.unmount()
    await act(flush)

    expect(mic.tracks[0]!.stop).toHaveBeenCalled()
    expect(mic.listening()).toBe(false)
  })

  it('leaves exactly one microphone open under StrictMode', async () => {
    const view = await mount(
      <StrictMode>
        <Stackmat />
      </StrictMode>
    )

    expect(mic.tracks.filter((track) => track.stop.mock.calls.length === 0)).toHaveLength(1)
    view.unmount()
    await act(flush)
    expect(mic.tracks.every((track) => track.stop.mock.calls.length > 0)).toBe(true)
  })

  it('follows a solve and saves the time the timer shows', async () => {
    await mount(<Stackmat />)

    send(0, 2)
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE })

    send(150)
    expect(timer()).toMatchObject({ isSolving: true, timerStatus: TimerStatus.SOLVING, solvingTime: 150 })
    send(900)
    expect(timer().solvingTime).toBe(900)

    send(12345)
    send(12345)
    send(12345)

    expect(save).toHaveBeenCalledExactlyOnceWith(12345)
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE })
  })

  it('clears the last solve when the timer is reset to zero', async () => {
    await mount(<Stackmat />)
    send(0, 2)
    send(100)
    send(5000)
    send(5000)
    useTimerStore.setState({ lastSolve: { time: 5000 } as Solve })

    send(0)

    expect(timer()).toMatchObject({ lastSolve: null, solvingTime: 0 })
  })

  it('reads a timer plugged in after the mode opened', async () => {
    await mount(<Stackmat />)
    act(() => mic.unplug())

    send(0, 2)
    send(80)
    send(3210)
    send(3210)

    expect(save).toHaveBeenCalledExactlyOnceWith(3210)
  })
})

describe('Free play Stackmat listener', () => {
  it('reports the finished time', async () => {
    const onFinish = vi.fn()
    await mount(<FreePlayStackmatListener onFinish={onFinish} disabled={false} />)

    send(0, 2)
    send(100)
    send(7777)
    send(7777)

    expect(onFinish).toHaveBeenCalledExactlyOnceWith(7777)
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE })
  })

  it('does not report a time while disabled', async () => {
    const onFinish = vi.fn()
    await mount(<FreePlayStackmatListener onFinish={onFinish} disabled />)

    send(0, 2)
    send(100)
    send(7777)
    send(7777)

    expect(onFinish).not.toHaveBeenCalled()
  })
})
