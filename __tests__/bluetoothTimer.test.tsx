import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import messages from '../messages/en.json'
import { useBluetoothTimerStore } from '@/features/bluetooth-timer/model/useBluetoothTimerStore'
import { useBluetoothTimerSolve } from '@/features/bluetooth-timer/model/useBluetoothTimerSolve'
import BluetoothTimer from '@/features/bluetooth-timer/ui/BluetoothTimer'
import { TimerStatus } from '@/features/timer/model/enums'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import type { Solve } from '@/entities/solve/model/types'
import { ganTimerPacket, installFakeGanTimer, STATE, uninstallBluetooth } from './fixtures/ganTimer'

const save = vi.hoisted(() => vi.fn(async (_ms: number) => {}))
const toastError = vi.hoisted(() => vi.fn())

vi.mock('@/features/timer/model/useSolveData', () => ({
  default: () => ({ saveSolveManualMode: save })
}))
vi.mock('sonner', () => ({ toast: { error: toastError } }))

const flush = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve()
}

const timer = () => useTimerStore.getState()

const resetStores = () => {
  useBluetoothTimerStore.getState().disconnect()
  useBluetoothTimerStore.setState({ status: 'idle', connection: null, lostConnection: false })
  useTimerStore.setState({
    isSolving: false,
    timerStatus: TimerStatus.IDLE,
    solvingTime: 0,
    lastSolve: null
  })
}

beforeEach(resetStores)
afterEach(() => {
  resetStores()
  uninstallBluetooth()
})

describe('useBluetoothTimerStore', () => {
  it('connects to the timer', async () => {
    installFakeGanTimer()

    await expect(useBluetoothTimerStore.getState().connect()).resolves.toBe('connected')
    expect(useBluetoothTimerStore.getState().status).toBe('connected')
    expect(useBluetoothTimerStore.getState().connection).not.toBeNull()
  })

  it('treats a dismissed device picker as cancelled, not an error', async () => {
    const fake = installFakeGanTimer()
    fake.requestDevice.mockRejectedValueOnce(
      new DOMException('User cancelled the requestDevice() chooser.', 'NotFoundError')
    )

    await expect(useBluetoothTimerStore.getState().connect()).resolves.toBe('cancelled')
    expect(useBluetoothTimerStore.getState().status).toBe('idle')
  })

  it('reports an error when the chosen GAN device is not a timer', async () => {
    installFakeGanTimer({ services: [] })

    await expect(useBluetoothTimerStore.getState().connect()).resolves.toBe('error')
    expect(useBluetoothTimerStore.getState().status).toBe('error')
  })

  it('ignores a second connect while the first is pending', async () => {
    const fake = installFakeGanTimer()
    const first = useBluetoothTimerStore.getState().connect()

    await expect(useBluetoothTimerStore.getState().connect()).resolves.toBe('cancelled')
    await expect(first).resolves.toBe('connected')
    expect(fake.requestDevice).toHaveBeenCalledTimes(1)
  })

  it('closes a connection that finishes after the user disconnected', async () => {
    const fake = installFakeGanTimer()
    const pending = useBluetoothTimerStore.getState().connect()
    useBluetoothTimerStore.getState().disconnect()

    await expect(pending).resolves.toBe('cancelled')
    await flush()
    expect(fake.server.connected).toBe(false)
    expect(useBluetoothTimerStore.getState().status).toBe('idle')
  })

  it('keeps only the newest attempt when the user reconnects while a picker was pending', async () => {
    const stale = installFakeGanTimer()
    let releaseStale: () => void = () => {}
    stale.requestDevice.mockImplementationOnce(
      () => new Promise((resolve) => (releaseStale = () => resolve(stale.device)))
    )
    const pendingStale = useBluetoothTimerStore.getState().connect()
    await vi.waitFor(() => expect(stale.requestDevice).toHaveBeenCalled())
    useBluetoothTimerStore.getState().disconnect()

    const fresh = installFakeGanTimer()
    let releaseFresh: () => void = () => {}
    fresh.requestDevice.mockImplementationOnce(
      () => new Promise((resolve) => (releaseFresh = () => resolve(fresh.device)))
    )
    const pendingFresh = useBluetoothTimerStore.getState().connect()
    await vi.waitFor(() => expect(fresh.requestDevice).toHaveBeenCalled())

    releaseStale()
    await expect(pendingStale).resolves.toBe('cancelled')
    expect(useBluetoothTimerStore.getState()).toMatchObject({ status: 'connecting', connection: null })

    releaseFresh()
    await expect(pendingFresh).resolves.toBe('connected')
    const freshConnection = useBluetoothTimerStore.getState().connection
    await flush()

    expect(stale.server.connected).toBe(false)
    expect(fresh.server.connected).toBe(true)
    expect(useBluetoothTimerStore.getState()).toMatchObject({ status: 'connected', connection: freshConnection })
  })

  it('goes back to idle when the timer turns off', async () => {
    const fake = installFakeGanTimer()
    await useBluetoothTimerStore.getState().connect()

    fake.powerOff()
    await flush()

    expect(useBluetoothTimerStore.getState().status).toBe('idle')
    expect(useBluetoothTimerStore.getState().connection).toBeNull()
  })

  it('drops a connection whose stream broke on a bad packet', async () => {
    const fake = installFakeGanTimer()
    await useBluetoothTimerStore.getState().connect()

    const bad = ganTimerPacket(STATE.HANDS_ON)
    bad[0] = 0x00
    fake.sendRaw(bad)
    await flush()

    expect(useBluetoothTimerStore.getState()).toMatchObject({ status: 'error', connection: null, lostConnection: true })
    expect(fake.server.connected).toBe(false)
  })

  it('disconnects the GATT server on disconnect', async () => {
    const fake = installFakeGanTimer()
    await useBluetoothTimerStore.getState().connect()

    useBluetoothTimerStore.getState().disconnect()
    await flush()

    expect(fake.server.disconnect).toHaveBeenCalled()
    expect(fake.server.connected).toBe(false)
    expect(useBluetoothTimerStore.getState().status).toBe('idle')
  })
})

describe('useBluetoothTimerSolve', () => {
  const connectAndListen = async () => {
    const fake = installFakeGanTimer()
    await useBluetoothTimerStore.getState().connect()
    const onFinish = vi.fn()
    const hook = renderHook(() =>
      useBluetoothTimerSolve(
        useBluetoothTimerStore((s) => s.connection),
        onFinish
      )
    )
    const send = (state: number, time?: { min: number; sec: number; ms: number }) => act(() => fake.send(state, time))
    return { fake, onFinish, hook, send }
  }

  it('follows a full solve and records the time from the timer, not the local clock', async () => {
    const { onFinish, send } = await connectAndListen()

    send(STATE.HANDS_ON)
    expect(timer().timerStatus).toBe(TimerStatus.HOLDING)
    send(STATE.GET_SET)
    expect(timer().timerStatus).toBe(TimerStatus.READY)
    send(STATE.RUNNING)
    expect(timer()).toMatchObject({ isSolving: true, timerStatus: TimerStatus.SOLVING })

    send(STATE.STOPPED, { min: 0, sec: 8, ms: 765 })
    expect(onFinish).toHaveBeenCalledExactlyOnceWith(8765)
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE, solvingTime: 8765 })

    send(STATE.FINISHED)
    expect(timer().solvingTime).toBe(8765)
    expect(onFinish).toHaveBeenCalledTimes(1)
  })

  it('runs a local clock while the timer is running', async () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    try {
      const { send } = await connectAndListen()
      send(STATE.RUNNING)
      act(() => vi.advanceTimersByTime(1000))
      expect(timer().solvingTime).toBeGreaterThan(900)
      send(STATE.STOPPED, { min: 0, sec: 1, ms: 50 })
      const stopped = timer().solvingTime
      act(() => vi.advanceTimersByTime(1000))
      expect(timer().solvingTime).toBe(stopped)
      expect(stopped).toBe(1050)
    } finally {
      vi.useRealTimers()
    }
  })

  it('goes back to idle when hands leave before the timer is ready', async () => {
    const { send, onFinish } = await connectAndListen()

    send(STATE.HANDS_ON)
    send(STATE.HANDS_OFF)

    expect(timer().timerStatus).toBe(TimerStatus.IDLE)
    expect(onFinish).not.toHaveBeenCalled()
  })

  it('clears the shown time when the timer is reset', async () => {
    const { send } = await connectAndListen()
    send(STATE.RUNNING)
    send(STATE.STOPPED, { min: 0, sec: 5, ms: 0 })
    useTimerStore.setState({ lastSolve: { time: 5000 } as Solve })

    send(STATE.IDLE)

    expect(timer()).toMatchObject({ solvingTime: 0, lastSolve: null, timerStatus: TimerStatus.IDLE })
  })

  it('never saves a stop that arrives without a start', async () => {
    const { send, onFinish } = await connectAndListen()

    send(STATE.STOPPED, { min: 0, sec: 9, ms: 0 })

    expect(onFinish).not.toHaveBeenCalled()
    expect(timer().solvingTime).toBe(0)
  })

  it('saves a repeated stop notification only once', async () => {
    const { send, onFinish } = await connectAndListen()
    send(STATE.RUNNING)

    send(STATE.STOPPED, { min: 0, sec: 7, ms: 1 })
    send(STATE.STOPPED, { min: 0, sec: 7, ms: 1 })

    expect(onFinish).toHaveBeenCalledTimes(1)
  })

  it('cancels the solve without saving when the timer is reset mid solve', async () => {
    const { send, onFinish } = await connectAndListen()
    useTimerStore.setState({ lastSolve: { time: 11000, plus2: false } as Solve })
    send(STATE.RUNNING)

    send(STATE.IDLE)

    expect(onFinish).not.toHaveBeenCalled()
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE, solvingTime: 11000 })
  })

  it('cancels the solve when the timer turns off mid solve', async () => {
    const { fake, send, onFinish } = await connectAndListen()
    send(STATE.RUNNING)

    await act(async () => {
      fake.powerOff()
      await flush()
    })

    expect(onFinish).not.toHaveBeenCalled()
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE, solvingTime: 0 })
    expect(useBluetoothTimerStore.getState().status).toBe('idle')
  })

  it('cancels the solve when a corrupt packet breaks the stream', async () => {
    const { fake, send, onFinish } = await connectAndListen()
    send(STATE.RUNNING)

    const bad = ganTimerPacket(STATE.STOPPED, { min: 0, sec: 3, ms: 0 })
    bad[4] ^= 0x01
    await act(async () => {
      fake.sendRaw(bad)
      await flush()
    })

    expect(onFinish).not.toHaveBeenCalled()
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE })
    expect(useBluetoothTimerStore.getState().status).toBe('error')
  })

  it('cancels the solve when the user disconnects mid solve', async () => {
    const { send, onFinish } = await connectAndListen()
    send(STATE.RUNNING)

    act(() => useBluetoothTimerStore.getState().disconnect())

    expect(onFinish).not.toHaveBeenCalled()
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE })
  })

  it('cancels the solve when the timer view unmounts mid solve', async () => {
    const { send, hook, onFinish } = await connectAndListen()
    send(STATE.RUNNING)

    hook.unmount()

    expect(onFinish).not.toHaveBeenCalled()
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE })
  })

  it('leaves a holding state when the view unmounts', async () => {
    const { send, hook } = await connectAndListen()
    send(STATE.HANDS_ON)

    hook.unmount()

    expect(timer().timerStatus).toBe(TimerStatus.IDLE)
  })

  it('uses the latest save callback', async () => {
    const fake = installFakeGanTimer()
    await useBluetoothTimerStore.getState().connect()
    const first = vi.fn()
    const second = vi.fn()
    const hook = renderHook(
      ({ cb }) =>
        useBluetoothTimerSolve(
          useBluetoothTimerStore((s) => s.connection),
          cb
        ),
      {
        initialProps: { cb: first }
      }
    )
    hook.rerender({ cb: second })

    act(() => fake.send(STATE.RUNNING))
    act(() => fake.send(STATE.STOPPED, { min: 0, sec: 4, ms: 0 }))

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledWith(4000)
  })
})

describe('BluetoothTimer', () => {
  const renderTimer = () =>
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <BluetoothTimer />
      </NextIntlClientProvider>
    )

  it('explains when the browser has no Web Bluetooth', () => {
    uninstallBluetooth()
    renderTimer()

    expect(screen.getByText(messages.Index.HomePage['bluetooth-timer-unsupported'])).toBeInTheDocument()
  })

  it('connects, saves a solve with the device time, and disconnects', async () => {
    const fake = installFakeGanTimer()
    renderTimer()

    await act(async () => {
      fireEvent.click(screen.getByTestId('bluetooth-timer-connect'))
      await flush()
    })
    expect(screen.getByTestId('bluetooth-timer-disconnect')).toBeInTheDocument()

    act(() => fake.send(STATE.RUNNING))
    act(() => fake.send(STATE.STOPPED, { min: 0, sec: 12, ms: 340 }))
    expect(save).toHaveBeenCalledExactlyOnceWith(12340)

    await act(async () => {
      fireEvent.click(screen.getByTestId('bluetooth-timer-disconnect'))
      await flush()
    })
    expect(screen.getByTestId('bluetooth-timer-connect')).toBeInTheDocument()
    expect(fake.server.connected).toBe(false)
  })

  it('shows an error toast when the connection fails', async () => {
    installFakeGanTimer({ services: [] })
    renderTimer()

    await act(async () => {
      fireEvent.click(screen.getByTestId('bluetooth-timer-connect'))
      await flush()
    })

    expect(toastError).toHaveBeenCalledWith(messages.Index.HomePage['timer-connection-error'])
    expect(screen.getByTestId('bluetooth-timer-connect')).toHaveTextContent(messages.Index.HomePage['retry-connection'])
  })

  it('stays quiet when the picker is dismissed', async () => {
    const fake = installFakeGanTimer()
    fake.requestDevice.mockRejectedValueOnce(
      new DOMException('User cancelled the requestDevice() chooser.', 'NotFoundError')
    )
    renderTimer()

    await act(async () => {
      fireEvent.click(screen.getByTestId('bluetooth-timer-connect'))
      await flush()
    })

    expect(toastError).not.toHaveBeenCalled()
    expect(screen.getByTestId('bluetooth-timer-connect')).toHaveTextContent(messages.Index.HomePage['connect-timer'])
  })

  it('tells the user when the connection drops on a bad packet', async () => {
    const fake = installFakeGanTimer()
    renderTimer()
    await act(async () => {
      fireEvent.click(screen.getByTestId('bluetooth-timer-connect'))
      await flush()
    })

    const bad = ganTimerPacket(STATE.HANDS_ON)
    bad[bad.length - 2] ^= 0x01
    await act(async () => {
      fake.sendRaw(bad)
      await flush()
    })

    expect(toastError).toHaveBeenCalledWith(messages.Index.HomePage['timer-connection-lost'])
  })

  it('reports a lost connection only once across remounts', async () => {
    const fake = installFakeGanTimer()
    const first = renderTimer()
    await act(async () => {
      fireEvent.click(screen.getByTestId('bluetooth-timer-connect'))
      await flush()
    })
    const bad = ganTimerPacket(STATE.HANDS_ON)
    bad[0] = 0x00
    await act(async () => {
      fake.sendRaw(bad)
      await flush()
    })
    first.unmount()

    renderTimer()

    expect(toastError).toHaveBeenCalledTimes(1)
    expect(screen.getByTestId('bluetooth-timer-connect')).toHaveTextContent(messages.Index.HomePage['retry-connection'])
  })

  it('hides the connection controls while the timer is in use', async () => {
    const fake = installFakeGanTimer()
    renderTimer()
    await act(async () => {
      fireEvent.click(screen.getByTestId('bluetooth-timer-connect'))
      await flush()
    })

    act(() => fake.send(STATE.HANDS_ON))

    expect(screen.getByTestId('bluetooth-timer-disconnect').parentElement).toHaveClass('invisible')
  })
})
