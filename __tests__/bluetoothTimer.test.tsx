import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import messages from '../messages/en.json'
import { useBluetoothTimerStore } from '@/features/bluetooth-timer/model/useBluetoothTimerStore'
import { useBluetoothTimerSolve } from '@/features/bluetooth-timer/model/useBluetoothTimerSolve'
import BluetoothTimer from '@/features/bluetooth-timer/ui/BluetoothTimer'
import { TimerStatus } from '@/features/timer/model/enums'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import type { Solve } from '@/entities/solve/model/types'
import {
  GAN_RAW,
  installFakeGanTimer,
  installFakeQiyiTimer,
  QIYI_RAW,
  uninstallBluetooth
} from '@nexustimer/bluetooth-timer/testing'

const save = vi.hoisted(() => vi.fn(async (_ms: number) => {}))
const toastError = vi.hoisted(() => vi.fn())

vi.mock('@/features/timer/model/useSolveData', () => ({
  default: () => ({ saveSolveManualMode: save })
}))
vi.mock('sonner', () => ({ toast: { error: toastError } }))

const flush = async () => {
  for (let i = 0; i < 10; i++) await Promise.resolve()
}

const timer = () => useTimerStore.getState()

let qiyiCount = 0
const nextQiyiName = () => `QY-Timer-${(0xa000 + ++qiyiCount).toString(16).toUpperCase()}`
const btStore = () => useBluetoothTimerStore.getState()

const resetStores = async () => {
  btStore().disconnect()
  await flush()
  useBluetoothTimerStore.setState({ status: 'idle', lostConnection: false, macRequest: null })
  useTimerStore.setState({
    isSolving: false,
    timerStatus: TimerStatus.IDLE,
    solvingTime: 0,
    lastSolve: null
  })
}

beforeEach(async () => {
  await resetStores()
  localStorage.clear()
})
afterEach(async () => {
  await resetStores()
  uninstallBluetooth()
})

describe('useBluetoothTimerStore', () => {
  it('connects to a GAN timer', async () => {
    installFakeGanTimer()

    await expect(btStore().connect()).resolves.toBe('connected')
    expect(btStore().status).toBe('connected')
  })

  it('treats a dismissed device picker as cancelled, not an error', async () => {
    const fake = installFakeGanTimer()
    fake.requestDevice.mockRejectedValueOnce(
      new DOMException('User cancelled the requestDevice() chooser.', 'NotFoundError')
    )

    await expect(btStore().connect()).resolves.toBe('cancelled')
    expect(btStore().status).toBe('idle')
  })

  it('reports an error when the chosen device is not a supported timer', async () => {
    const fake = installFakeGanTimer({ name: 'GAN12 ui', services: [] })

    await expect(btStore().connect()).resolves.toBe('error')
    await flush()
    expect(btStore().status).toBe('error')
    expect(fake.server.connected).toBe(false)
  })

  it('reports Bluetooth turned off apart from other errors', async () => {
    installFakeGanTimer({ availability: false })

    await expect(btStore().connect()).resolves.toBe('unavailable')
    expect(btStore().status).toBe('error')
  })

  it('ignores a second connect while the first is pending', async () => {
    const fake = installFakeGanTimer()
    const first = btStore().connect()

    await expect(btStore().connect()).resolves.toBe('cancelled')
    await expect(first).resolves.toBe('connected')
    expect(fake.requestDevice).toHaveBeenCalledTimes(1)
  })

  it('closes a connection that finishes after the user disconnected', async () => {
    const fake = installFakeGanTimer()
    let release: () => void = () => {}
    fake.requestDevice.mockImplementationOnce(() => new Promise((resolve) => (release = () => resolve(fake.device))))
    const pending = btStore().connect()
    await vi.waitFor(() => expect(fake.requestDevice).toHaveBeenCalled())

    btStore().disconnect()
    release()

    await expect(pending).resolves.toBe('cancelled')
    await flush()
    expect(fake.server.connected).toBe(false)
    expect(btStore().status).toBe('idle')
  })

  it('lets a new attempt start only after a stale one is closed', async () => {
    const stale = installFakeGanTimer()
    let releaseStale: () => void = () => {}
    stale.requestDevice.mockImplementationOnce(
      () => new Promise((resolve) => (releaseStale = () => resolve(stale.device)))
    )
    const pendingStale = btStore().connect()
    await vi.waitFor(() => expect(stale.requestDevice).toHaveBeenCalled())
    btStore().disconnect()

    const fresh = installFakeGanTimer({ name: 'GAN-FRESH' })
    const pendingFresh = btStore().connect()
    await flush()
    expect(fresh.requestDevice).not.toHaveBeenCalled()

    releaseStale()
    await expect(pendingStale).resolves.toBe('cancelled')
    await expect(pendingFresh).resolves.toBe('connected')

    expect(stale.server.connected).toBe(false)
    expect(fresh.server.connected).toBe(true)
    expect(btStore().status).toBe('connected')

    const events: unknown[] = []
    const unsubscribe = (
      await import('@/features/bluetooth-timer/model/useBluetoothTimerStore')
    ).subscribeBluetoothTimerEvents((event) => events.push(event))
    fresh.send(GAN_RAW.HANDS_ON)
    unsubscribe()
    expect(events).toEqual([{ state: 'handsOn' }])
  })

  it('marks the connection as lost when the timer turns off', async () => {
    const fake = installFakeGanTimer()
    await btStore().connect()

    fake.powerOff()
    await flush()

    expect(btStore()).toMatchObject({ status: 'idle', lostConnection: true })
  })

  it('does not mark a lost connection when the user disconnects', async () => {
    const fake = installFakeGanTimer()
    await btStore().connect()

    btStore().disconnect()
    await flush()

    expect(fake.server.disconnect).toHaveBeenCalled()
    expect(fake.server.connected).toBe(false)
    expect(btStore()).toMatchObject({ status: 'idle', lostConnection: false })
  })

  it('asks for a QiYi MAC, suggests the one cstimer derives, and remembers the answer', async () => {
    const fake = installFakeQiyiTimer({ name: 'QY-Timer-AB12' })
    const pending = btStore().connect()
    await vi.waitFor(() => expect(btStore().macRequest).not.toBeNull())

    expect(btStore().macRequest).toEqual({ deviceName: 'QY-Timer-AB12', suggestedMac: 'CC:A1:00:00:AB:12' })
    btStore().provideMac('cc-a1-11-22-ab-12')

    await expect(pending).resolves.toBe('connected')
    expect(btStore().macRequest).toBeNull()
    expect(localStorage.getItem('nexus-bttimer-mac:QY-Timer-AB12')).toBe('CC:A1:11:22:AB:12')
    expect(fake.messages()[0].data.slice(11)).toEqual([0x12, 0xab, 0x22, 0x11, 0xa1, 0xcc])
  })

  it('reconnects the same QiYi timer without asking again, like cstimer', async () => {
    const name = nextQiyiName()
    installFakeQiyiTimer({ name })
    const first = btStore().connect()
    await vi.waitFor(() => expect(btStore().macRequest).not.toBeNull())
    btStore().provideMac(btStore().macRequest!.suggestedMac)
    await first
    btStore().disconnect()
    await flush()

    const again = installFakeQiyiTimer({ name })
    await expect(btStore().connect()).resolves.toBe('connected')
    expect(again.messages()[0].cmd).toBe(1)
  })

  it('suggests the remembered MAC over the derived one', async () => {
    const name = nextQiyiName()
    localStorage.setItem(`nexus-bttimer-mac:${name}`, 'CC:A1:99:88:AB:12')
    installFakeQiyiTimer({ name })
    const pending = btStore().connect()
    await vi.waitFor(() => expect(btStore().macRequest).not.toBeNull())

    expect(btStore().macRequest?.suggestedMac).toBe('CC:A1:99:88:AB:12')
    btStore().provideMac(btStore().macRequest!.suggestedMac)
    await expect(pending).resolves.toBe('connected')
  })

  it('treats a cancelled MAC request as cancelled and leaves the timer', async () => {
    const fake = installFakeQiyiTimer({ name: nextQiyiName() })
    const pending = btStore().connect()
    await vi.waitFor(() => expect(btStore().macRequest).not.toBeNull())

    btStore().provideMac(null)

    await expect(pending).resolves.toBe('cancelled')
    await flush()
    expect(btStore()).toMatchObject({ status: 'idle', macRequest: null })
    expect(fake.server.connected).toBe(false)
    expect(fake.write.writes).toEqual([])
  })

  it('does not report a lost connection for a timer that turns off before it finished connecting', async () => {
    const fake = installFakeQiyiTimer({ name: nextQiyiName() })
    const pending = btStore().connect()
    await vi.waitFor(() => expect(btStore().macRequest).not.toBeNull())

    fake.powerOff()
    await flush()
    expect(btStore()).toMatchObject({ status: 'connecting', lostConnection: false })

    btStore().provideMac(null)
    await expect(pending).resolves.toBe('cancelled')
    expect(btStore().lostConnection).toBe(false)
  })

  it('closes the MAC request when the user disconnects', async () => {
    const fake = installFakeQiyiTimer({ name: nextQiyiName() })
    const pending = btStore().connect()
    await vi.waitFor(() => expect(btStore().macRequest).not.toBeNull())

    btStore().disconnect()

    await expect(pending).resolves.toBe('cancelled')
    await flush()
    expect(btStore()).toMatchObject({ status: 'idle', macRequest: null })
    expect(fake.server.connected).toBe(false)
  })
})

describe('useBluetoothTimerSolve', () => {
  const listen = (onFinish = vi.fn()) => {
    const hook = renderHook(() =>
      useBluetoothTimerSolve(
        useBluetoothTimerStore((s) => s.status === 'connected'),
        onFinish
      )
    )
    return { hook, onFinish }
  }

  const connectGan = async () => {
    const fake = installFakeGanTimer()
    await btStore().connect()
    const { hook, onFinish } = listen()
    const send = (state: number, time?: { min: number; sec: number; ms: number }) => act(() => fake.send(state, time))
    return { fake, onFinish, hook, send }
  }

  const connectQiyi = async () => {
    const fake = installFakeQiyiTimer({ name: nextQiyiName() })
    const pending = btStore().connect()
    await vi.waitFor(() => expect(btStore().macRequest).not.toBeNull())
    btStore().provideMac(btStore().macRequest!.suggestedMac)
    await pending
    const { hook, onFinish } = listen()
    return { fake, onFinish, hook }
  }

  it('follows a full GAN solve and records the time from the timer', async () => {
    const { onFinish, send } = await connectGan()

    send(GAN_RAW.HANDS_ON)
    expect(timer().timerStatus).toBe(TimerStatus.HOLDING)
    send(GAN_RAW.GET_SET)
    expect(timer().timerStatus).toBe(TimerStatus.READY)
    send(GAN_RAW.RUNNING)
    expect(timer()).toMatchObject({ isSolving: true, timerStatus: TimerStatus.SOLVING })

    send(GAN_RAW.STOPPED, { min: 0, sec: 8, ms: 765 })
    expect(onFinish).toHaveBeenCalledExactlyOnceWith(8765)
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE, solvingTime: 8765 })

    send(GAN_RAW.FINISHED)
    send(GAN_RAW.STOPPED, { min: 0, sec: 8, ms: 765 })
    expect(timer().solvingTime).toBe(8765)
    expect(onFinish).toHaveBeenCalledTimes(1)
  })

  it('clears the shown time when the GAN timer is reset', async () => {
    const { send } = await connectGan()
    send(GAN_RAW.RUNNING)
    send(GAN_RAW.STOPPED, { min: 0, sec: 5, ms: 0 })
    useTimerStore.setState({ lastSolve: { time: 5000 } as Solve })

    send(GAN_RAW.RESET)

    expect(timer()).toMatchObject({ solvingTime: 0, lastSolve: null, timerStatus: TimerStatus.IDLE })
  })

  it('cancels without saving when the GAN timer is reset mid solve', async () => {
    const { send, onFinish } = await connectGan()
    useTimerStore.setState({ lastSolve: { time: 11000, plus2: false } as Solve })
    send(GAN_RAW.RUNNING)

    send(GAN_RAW.RESET)

    expect(onFinish).not.toHaveBeenCalled()
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE, solvingTime: 11000 })
  })

  it('goes back to idle when hands leave before the timer is ready', async () => {
    const { send, onFinish } = await connectGan()

    send(GAN_RAW.HANDS_ON)
    send(GAN_RAW.HANDS_OFF)

    expect(timer().timerStatus).toBe(TimerStatus.IDLE)
    expect(onFinish).not.toHaveBeenCalled()
  })

  it('runs a local clock while the timer is running and shows the device time at the end', async () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    try {
      const { send } = await connectGan()
      send(GAN_RAW.RUNNING)
      act(() => vi.advanceTimersByTime(1000))
      expect(timer().solvingTime).toBeGreaterThan(900)
      send(GAN_RAW.STOPPED, { min: 0, sec: 1, ms: 50 })
      act(() => vi.advanceTimersByTime(1000))
      expect(timer().solvingTime).toBe(1050)
    } finally {
      vi.useRealTimers()
    }
  })

  it('cancels the solve when the timer turns off mid solve', async () => {
    const { fake, send, onFinish } = await connectGan()
    send(GAN_RAW.RUNNING)

    await act(async () => {
      fake.powerOff()
      await flush()
    })

    expect(onFinish).not.toHaveBeenCalled()
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE, solvingTime: 0 })
    expect(btStore().status).toBe('idle')
  })

  it('cancels the solve when the user disconnects mid solve', async () => {
    const { send, onFinish } = await connectGan()
    send(GAN_RAW.RUNNING)

    act(() => btStore().disconnect())

    expect(onFinish).not.toHaveBeenCalled()
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE })
  })

  it('cancels the solve when the timer view unmounts mid solve', async () => {
    const { send, hook, onFinish } = await connectGan()
    send(GAN_RAW.RUNNING)

    hook.unmount()

    expect(onFinish).not.toHaveBeenCalled()
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE })
  })

  it('leaves a holding state when the view unmounts', async () => {
    const { send, hook } = await connectGan()
    send(GAN_RAW.HANDS_ON)

    hook.unmount()

    expect(timer().timerStatus).toBe(TimerStatus.IDLE)
  })

  it('uses the latest save callback', async () => {
    const fake = installFakeGanTimer()
    await btStore().connect()
    const first = vi.fn()
    const second = vi.fn()
    const hook = renderHook(
      ({ cb }) =>
        useBluetoothTimerSolve(
          useBluetoothTimerStore((s) => s.status === 'connected'),
          cb
        ),
      { initialProps: { cb: first } }
    )
    hook.rerender({ cb: second })

    act(() => fake.send(GAN_RAW.RUNNING))
    act(() => fake.send(GAN_RAW.STOPPED, { min: 0, sec: 4, ms: 0 }))

    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledWith(4000)
  })

  it('follows a full QiYi solve with inspection and saves it once', async () => {
    const { fake, onFinish } = await connectQiyi()

    act(() => fake.sendStatus(QIYI_RAW.INSPECTION))
    act(() => fake.sendStatus(QIYI_RAW.GET_SET))
    expect(timer().timerStatus).toBe(TimerStatus.READY)
    act(() => fake.sendStatus(QIYI_RAW.RUNNING))
    expect(timer()).toMatchObject({ isSolving: true, timerStatus: TimerStatus.SOLVING })

    await act(async () => {
      fake.sendRecord(9876, 12000)
      fake.sendStatus(QIYI_RAW.STOPPED, 9876)
      fake.sendStatus(QIYI_RAW.FINISHED, 9876)
      await flush()
    })

    expect(onFinish).toHaveBeenCalledExactlyOnceWith(9876)
    expect(timer()).toMatchObject({ isSolving: false, timerStatus: TimerStatus.IDLE, solvingTime: 9876 })

    act(() => fake.sendStatus(QIYI_RAW.IDLE))
    expect(timer()).toMatchObject({ solvingTime: 0, lastSolve: null })
  })

  it('picks up a QiYi solve that was already running when the status arrives', async () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    try {
      const { fake } = await connectQiyi()

      act(() => fake.sendStatus(QIYI_RAW.RUNNING, 2500))
      expect(timer().solvingTime).toBe(2500)
      act(() => vi.advanceTimersByTime(500))
      expect(timer().solvingTime).toBeGreaterThanOrEqual(2900)
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('BluetoothTimer', () => {
  const renderTimer = () =>
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <BluetoothTimer />
      </NextIntlClientProvider>
    )

  const clickConnect = () =>
    act(async () => {
      fireEvent.click(screen.getByTestId('bluetooth-timer-connect'))
      await flush()
    })

  it('explains when the browser has no Web Bluetooth', () => {
    uninstallBluetooth()
    renderTimer()

    expect(screen.getByText(messages.Index.HomePage['bluetooth-timer-unsupported'])).toBeInTheDocument()
  })

  it('connects a GAN timer, saves a solve with the device time, and disconnects', async () => {
    const fake = installFakeGanTimer()
    renderTimer()

    await clickConnect()
    expect(screen.getByTestId('bluetooth-timer-disconnect')).toBeInTheDocument()

    act(() => fake.send(GAN_RAW.RUNNING))
    act(() => fake.send(GAN_RAW.STOPPED, { min: 0, sec: 12, ms: 340 }))
    expect(save).toHaveBeenCalledExactlyOnceWith(12340)

    await act(async () => {
      fireEvent.click(screen.getByTestId('bluetooth-timer-disconnect'))
      await flush()
    })
    expect(screen.getByTestId('bluetooth-timer-connect')).toBeInTheDocument()
    expect(fake.server.connected).toBe(false)
  })

  it('connects a QiYi timer through the MAC form', async () => {
    const fake = installFakeQiyiTimer({ name: 'QY-Timer-C0DE' })
    renderTimer()

    await clickConnect()
    await vi.waitFor(() => expect(screen.getByTestId('bluetooth-timer-mac-form')).toBeInTheDocument())
    const input = screen.getByTestId('bluetooth-timer-mac-input') as HTMLInputElement
    expect(input.value).toBe('CC:A1:00:00:C0:DE')
    expect(screen.getByText(messages.Index.HomePage['timer-mac-desc'])).toBeInTheDocument()

    fireEvent.change(input, { target: { value: 'not a mac' } })
    fireEvent.click(screen.getByTestId('bluetooth-timer-mac-submit'))
    expect(screen.getByText(messages.Index.HomePage['timer-mac-invalid'])).toBeInTheDocument()

    fireEvent.change(input, { target: { value: 'cc:a1:00:00:c0:de' } })
    await act(async () => {
      fireEvent.click(screen.getByTestId('bluetooth-timer-mac-submit'))
      await flush()
    })
    await vi.waitFor(() => expect(screen.getByTestId('bluetooth-timer-disconnect')).toBeInTheDocument())
    expect(fake.messages()[0].cmd).toBe(1)

    act(() => fake.sendStatus(QIYI_RAW.RUNNING))
    await act(async () => {
      fake.sendRecord(7777)
      await flush()
    })
    expect(save).toHaveBeenCalledExactlyOnceWith(7777)
  })

  it('goes back to the connect button when the MAC form is cancelled', async () => {
    installFakeQiyiTimer({ name: nextQiyiName() })
    renderTimer()

    await clickConnect()
    await vi.waitFor(() => expect(screen.getByTestId('bluetooth-timer-mac-form')).toBeInTheDocument())
    await act(async () => {
      fireEvent.click(screen.getByText(messages.Index.Inputs.cancel))
      await flush()
    })

    await vi.waitFor(() =>
      expect(screen.getByTestId('bluetooth-timer-connect')).toHaveTextContent(messages.Index.HomePage['connect-timer'])
    )
    expect(toastError).not.toHaveBeenCalled()
  })

  it('shows an error toast when the connection fails', async () => {
    installFakeGanTimer({ name: 'GAN12 ui', services: [] })
    renderTimer()

    await clickConnect()

    await vi.waitFor(() => expect(toastError).toHaveBeenCalledWith(messages.Index.HomePage['timer-connection-error']))
    expect(screen.getByTestId('bluetooth-timer-connect')).toHaveTextContent(messages.Index.HomePage['retry-connection'])
  })

  it('asks to turn Bluetooth on when it is off', async () => {
    installFakeGanTimer({ availability: false })
    renderTimer()

    await clickConnect()

    expect(toastError).toHaveBeenCalledExactlyOnceWith(messages.Index.HomePage['bluetooth-off'])
  })

  it('stays quiet when the picker is dismissed', async () => {
    const fake = installFakeGanTimer()
    fake.requestDevice.mockRejectedValueOnce(
      new DOMException('User cancelled the requestDevice() chooser.', 'NotFoundError')
    )
    renderTimer()

    await clickConnect()

    expect(toastError).not.toHaveBeenCalled()
    expect(screen.getByTestId('bluetooth-timer-connect')).toHaveTextContent(messages.Index.HomePage['connect-timer'])
  })

  it('tells the user once when the timer turns off', async () => {
    const fake = installFakeGanTimer()
    const first = renderTimer()
    await clickConnect()

    await act(async () => {
      fake.powerOff()
      await flush()
    })
    first.unmount()
    renderTimer()

    expect(toastError).toHaveBeenCalledExactlyOnceWith(messages.Index.HomePage['timer-connection-lost'])
    expect(screen.getByTestId('bluetooth-timer-connect')).toHaveTextContent(messages.Index.HomePage['connect-timer'])
  })

  it('hides the connection controls while the timer is in use', async () => {
    const fake = installFakeGanTimer()
    renderTimer()
    await clickConnect()

    act(() => fake.send(GAN_RAW.HANDS_ON))

    expect(screen.getByTestId('bluetooth-timer-disconnect').parentElement).toHaveClass('invisible')
  })
})
