import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createStackmatTimer,
  isStackmatSupported,
  StackmatUnsupportedError,
  type StackmatState,
  type StackmatTimerOptions
} from '../src'
import {
  bitsToSamples,
  installFakeMicrophone,
  stackmatBits,
  stackmatPacket,
  uninstallFakeMicrophone,
  type FakeMicrophoneOptions
} from '../src/testing'

const flush = async () => {
  for (let i = 0; i < 10; i++) await Promise.resolve()
}

async function setup(options: StackmatTimerOptions = {}, mic: FakeMicrophoneOptions = {}) {
  const fake = installFakeMicrophone(mic)
  const timer = createStackmatTimer(options)
  const states: StackmatState[] = []
  timer.onState((state) => states.push(state))
  await timer.connect()
  current = timer
  return { fake, timer, states, last: () => states.at(-1) }
}

let current: ReturnType<typeof createStackmatTimer> | null = null

afterEach(async () => {
  await current?.disconnect()
  current = null
  uninstallFakeMicrophone()
})

describe('stackmatPacket', () => {
  it('builds the packet a Gen 4 timer sends', () => {
    expect(stackmatPacket(83456)).toBe(`I123456${String.fromCharCode(64 + 21)}\n\r`)
    expect(stackmatPacket(83456, { digits: 5, head: ' ' })).toBe(` 12345${String.fromCharCode(64 + 15)}\n\r`)
  })
})

describe('support', () => {
  it('needs getUserMedia and AudioContext', () => {
    uninstallFakeMicrophone()
    expect(isStackmatSupported()).toBe(false)
    installFakeMicrophone()
    expect(isStackmatSupported()).toBe(true)
    Reflect.deleteProperty(navigator, 'mediaDevices')
    expect(isStackmatSupported()).toBe(false)
  })

  it('rejects connect when the browser cannot record audio', async () => {
    uninstallFakeMicrophone()
    await expect(createStackmatTimer().connect()).rejects.toBeInstanceOf(StackmatUnsupportedError)
  })
})

describe('connecting', () => {
  it('opens the microphone raw, without echo cancellation or noise suppression', async () => {
    const { fake } = await setup()

    expect(fake.getUserMedia).toHaveBeenCalledExactlyOnceWith({
      audio: { echoCancellation: false, noiseSuppression: false }
    })
    expect(fake.listening()).toBe(true)
  })

  it('asks for the chosen input device', async () => {
    const { fake } = await setup({ deviceId: 'usb-mic' })

    expect(fake.getUserMedia).toHaveBeenCalledWith({
      audio: { echoCancellation: false, noiseSuppression: false, deviceId: { exact: 'usb-mic' } }
    })
  })

  it('resumes an AudioContext the browser started suspended', async () => {
    const { fake } = await setup({}, { contextState: 'suspended' })

    expect(fake.contexts[0]!.resume).toHaveBeenCalled()
  })

  it('rejects when the microphone permission is denied', async () => {
    installFakeMicrophone({ permission: 'denied' })
    current = createStackmatTimer()

    await expect(current.connect()).rejects.toMatchObject({ name: 'NotAllowedError' })
  })

  it('opens the microphone once when connect is called twice', async () => {
    const { fake, timer } = await setup()

    await timer.connect()

    expect(fake.getUserMedia).toHaveBeenCalledTimes(1)
    expect(fake.contexts).toHaveLength(1)
  })

  it('lists audio inputs and names unlabeled ones', async () => {
    installFakeMicrophone({
      devices: [
        { deviceId: 'a', label: 'USB Audio' },
        { deviceId: 'b', label: '' }
      ]
    })

    await expect(createStackmatTimer().listInputDevices()).resolves.toEqual([
      { deviceId: 'a', label: 'USB Audio' },
      { deviceId: 'b', label: 'microphone 2' }
    ])
  })
})

describe('decoding the Stackmat signal', () => {
  it('reads a 6 digit time after syncing to the signal', async () => {
    const { fake, last } = await setup()

    fake.sendTime(83456, { repeat: 2 })

    expect(last()).toMatchObject({ timeMs: 83456, connected: true, running: false })
  })

  it('reads a 5 digit time as hundredths', async () => {
    const { fake, last } = await setup()

    fake.sendTime(12340, { digits: 5, repeat: 2 })

    expect(last()).toMatchObject({ timeMs: 12340, connected: true })
  })

  it('reads an inverted signal', async () => {
    const { fake, last } = await setup()

    fake.sendTime(4321, { invert: true, repeat: 2 })

    expect(last()).toMatchObject({ timeMs: 4321, connected: true })
  })

  it('reads a quiet signal', async () => {
    const { fake, last } = await setup()

    fake.sendTime(777, { amplitude: 0.05, repeat: 40 })

    expect(last()).toMatchObject({ timeMs: 777, connected: true })
  })

  it('reports running while the time goes up and stopped when it holds', async () => {
    const { fake, states } = await setup()

    fake.sendTime(0, { repeat: 2 })
    fake.sendTime(100)
    fake.sendTime(200)
    fake.sendTime(250)
    fake.sendTime(250)

    expect(states.map((state) => [state.timeMs, state.running])).toEqual([
      [0, false],
      [100, true],
      [200, true],
      [250, true],
      [250, false]
    ])
  })

  it('drops a packet with a bad checksum', async () => {
    const { fake, states } = await setup()
    fake.sendTime(500, { repeat: 2 })
    const count = states.length

    const packet = stackmatPacket(900)
    const corrupted = packet.slice(0, 7) + String.fromCharCode(packet.charCodeAt(7) + 1) + packet.slice(8)
    fake.play(bitsToSamples(stackmatBits(corrupted)))

    expect(states.length).toBe(count)
  })

  it('drops a packet with an unknown head', async () => {
    const { fake, states } = await setup()
    fake.sendTime(500, { repeat: 2 })
    const count = states.length

    fake.sendTime(900, { head: 'X' })

    expect(states.length).toBe(count)
  })

  it('ignores the head byte unless asked, like cstimer by default', async () => {
    const { fake, last } = await setup()

    fake.sendTime(0, { head: 'A', repeat: 2 })

    expect(last()).toMatchObject({ signalHeader: 'S', greenLight: false, leftHand: false, rightHand: false })
  })

  it('reads hands and the green light from the head byte when asked', async () => {
    const { fake, last } = await setup({ useSignalHeader: true })

    fake.sendTime(0, { head: 'L', repeat: 2 })
    expect(last()).toMatchObject({ signalHeader: 'L', leftHand: true, rightHand: false, greenLight: false })
    fake.sendTime(0, { head: 'C' })
    expect(last()).toMatchObject({ leftHand: true, rightHand: true, greenLight: false })
    fake.sendTime(0, { head: 'A' })
    expect(last()).toMatchObject({ leftHand: true, rightHand: true, greenLight: true })
    fake.sendTime(10, { head: ' ' })
    expect(last()).toMatchObject({ running: true })
  })

  it('reports the timer as off when the signal stops', async () => {
    const { fake, last } = await setup()
    fake.sendTime(1500, { repeat: 2 })

    fake.unplug()

    expect(last()).toMatchObject({ timeMs: 1500, connected: false })
  })

  it('does not read a MoYu signal as Stackmat', async () => {
    const { fake, states } = await setup()

    fake.sendMoyuTime(12345, { repeat: 3 })

    expect(states.some((state) => state.timeMs === 12345)).toBe(false)
  })
})

describe('MoYu protocol', () => {
  it('reads the 8000 baud frames cstimer decodes', async () => {
    const { fake, states } = await setup({ protocol: 'moyu' })

    fake.sendMoyuTime(0, { repeat: 2 })
    fake.sendMoyuTime(12345)
    fake.sendMoyuTime(12345)

    expect(states.map((state) => [state.timeMs, state.running])).toEqual([
      [0, false],
      [0, false],
      [12345, true],
      [12345, false]
    ])
  })
})

describe('disconnecting', () => {
  it('releases the microphone and the audio context', async () => {
    const { fake, timer } = await setup()

    await timer.disconnect()

    expect(fake.tracks[0]!.stop).toHaveBeenCalled()
    expect(fake.contexts[0]!.close).toHaveBeenCalled()
    expect(fake.listening()).toBe(false)
  })

  it('stops reporting states', async () => {
    const { fake, timer, states } = await setup()
    fake.sendTime(100, { repeat: 2 })
    const count = states.length

    await timer.disconnect()
    fake.sendTime(200, { repeat: 2 })

    expect(states.length).toBe(count)
  })

  it('releases the microphone when disconnect comes before the permission prompt resolves', async () => {
    const fake = installFakeMicrophone()
    let grant: () => void = () => {}
    const stream = { getTracks: () => [track] }
    const track = { stop: vi.fn() }
    fake.getUserMedia.mockImplementationOnce(() => new Promise((resolve) => (grant = () => resolve(stream))))
    const timer = createStackmatTimer()

    const pending = timer.connect()
    await vi.waitFor(() => expect(fake.getUserMedia).toHaveBeenCalled())
    await timer.disconnect()
    grant()
    await pending
    await flush()

    expect(track.stop).toHaveBeenCalled()
  })

  it('can connect again', async () => {
    const { fake, timer, last } = await setup()
    await timer.disconnect()

    await timer.connect()
    fake.sendTime(2468, { repeat: 2 })

    expect(fake.getUserMedia).toHaveBeenCalledTimes(2)
    expect(last()).toMatchObject({ timeMs: 2468, connected: true })
  })

  it('does nothing before any connect', async () => {
    await expect(createStackmatTimer().disconnect()).resolves.toBeUndefined()
  })
})

describe('listeners', () => {
  it('stop after they unsubscribe', async () => {
    const { fake, timer } = await setup()
    const listener = vi.fn()
    const unsubscribe = timer.onState(listener)

    fake.sendTime(100, { repeat: 2 })
    const calls = listener.mock.calls.length
    unsubscribe()
    fake.sendTime(200)

    expect(calls).toBeGreaterThan(0)
    expect(listener).toHaveBeenCalledTimes(calls)
  })

  it('belong to their own timer', async () => {
    installFakeMicrophone()
    const other = createStackmatTimer()
    const otherStates: StackmatState[] = []
    other.onState((state) => otherStates.push(state))
    const { fake } = await setup()

    fake.sendTime(100, { repeat: 2 })

    expect(otherStates).toEqual([])
  })
})
