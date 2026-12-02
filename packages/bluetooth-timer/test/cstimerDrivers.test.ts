import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  BluetoothUnavailableError,
  ConnectCancelledError,
  createBluetoothTimer,
  type MacRequest,
  type TimerEvent
} from '../src'
import { TIMER_STATES } from '../src/events'
import { installAes128 } from '../src/vendor/aes128'
import { createCstimerTimerGroup } from '../src/vendor'
import {
  aesDecryptBlock,
  aesEncryptBlock,
  GAN_RAW,
  GAN_SERVICE,
  ganPacket,
  installFakeGanTimer,
  installFakeQiyiTimer,
  QIYI_CIC,
  QIYI_RAW,
  QIYI_SERVICE,
  qiyiFrames,
  qiyiMessage,
  uninstallBluetooth
} from '../src/testing'

const flush = async () => {
  for (let i = 0; i < 10; i++) await Promise.resolve()
}

function setup(requestMac = vi.fn(async (_request: MacRequest): Promise<string | null> => null)) {
  const timer = createBluetoothTimer({ requestMac })
  const events: TimerEvent[] = []
  const disconnected = vi.fn()
  timer.onEvent((event) => events.push(event))
  timer.onDisconnect(disconnected)
  return { timer, events, disconnected, requestMac }
}

let current: ReturnType<typeof setup> | null = null

afterEach(async () => {
  await current?.timer.disconnect()
  current = null
  uninstallBluetooth()
})

describe('cstimer AES-128', () => {
  const $ = { noop: () => {}, isArray: Array.isArray, now: () => Date.now() } as Parameters<typeof installAes128>[0]
  installAes128($)
  const aes128 = $['aes128'] as (key: number[]) => {
    encrypt: (block: number[]) => number[]
    decrypt: (block: number[]) => number[]
  }
  const hex = (s: string) => s.match(/../g)!.map((b) => parseInt(b, 16))

  it('matches the FIPS-197 example vector', () => {
    const aes = aes128(hex('000102030405060708090a0b0c0d0e0f'))
    const block = hex('00112233445566778899aabbccddeeff')
    aes.encrypt(block)
    expect(block).toEqual(hex('69c4e0d86a7b0430d8cdb78070b4c55a'))
    aes.decrypt(block)
    expect(block).toEqual(hex('00112233445566778899aabbccddeeff'))
  })

  it('agrees with Node AES-128-ECB on the QiYi key', () => {
    const aes = aes128(Array(16).fill(0x77))
    for (let n = 0; n < 50; n++) {
      const block = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256))
      expect(aes.encrypt(block.slice())).toEqual(aesEncryptBlock(block))
      expect(aes.decrypt(block.slice())).toEqual(aesDecryptBlock(block))
    }
  })
})

describe('device selection', () => {
  it('names every cstimer state number', () => {
    const { CONST } = createCstimerTimerGroup(
      { log: () => {}, chkAvail: async () => {}, reqMacAddr: async () => '' },
      false
    )

    expect(Object.fromEntries(Object.entries(CONST).map(([name, value]) => [name, TIMER_STATES[value]]))).toEqual({
      DISCONNECT: 'disconnected',
      GET_SET: 'getSet',
      HANDS_OFF: 'handsOff',
      RUNNING: 'running',
      STOPPED: 'stopped',
      IDLE: 'idle',
      HANDS_ON: 'handsOn',
      FINISHED: 'finished',
      INSPECTION: 'inspection',
      GAN_RESET: 'reset'
    })
  })

  it('asks the picker for GAN and QiYi timers', async () => {
    current = setup()
    const fake = installFakeGanTimer()
    await current.timer.connect()

    const options = fake.requestDevice.mock.calls[0]![0]
    expect(options.filters).toEqual(
      expect.arrayContaining([
        { namePrefix: 'GAN' },
        { namePrefix: 'Gan' },
        { namePrefix: 'gan' },
        { namePrefix: 'QY-Timer' },
        { namePrefix: 'QY-Adapter' },
        { services: [GAN_SERVICE] }
      ])
    )
    expect(options.optionalServices).toEqual(expect.arrayContaining([GAN_SERVICE, QIYI_SERVICE]))
    expect(options.optionalManufacturerData).toEqual([QIYI_CIC])
  })

  it('finds a GAN timer by its service when the name does not say GAN', async () => {
    current = setup()
    const fake = installFakeGanTimer({ name: 'Timer-0042' })
    await current.timer.connect()

    fake.send(GAN_RAW.HANDS_ON)
    expect(current.events).toEqual([{ state: 'handsOn' }])
  })

  it('rejects a device that is not a supported timer and releases it', async () => {
    current = setup()
    const fake = installFakeGanTimer({ name: 'GAN12 ui', services: [] })

    await expect(current.timer.connect()).rejects.toThrow()
    await flush()
    expect(fake.server.connected).toBe(false)
  })

  it('rejects when Bluetooth is turned off', async () => {
    current = setup()
    installFakeGanTimer({ availability: false })

    await expect(current.timer.connect()).rejects.toBeInstanceOf(BluetoothUnavailableError)
  })

  it('rejects as cancelled when the picker is dismissed', async () => {
    current = setup()
    const fake = installFakeGanTimer()
    fake.requestDevice.mockRejectedValueOnce(
      new DOMException('User cancelled the requestDevice() chooser.', 'NotFoundError')
    )

    await expect(current.timer.connect()).rejects.toMatchObject({ name: 'ConnectCancelledError', reason: 'picker' })
  })

  it('keeps instances apart', async () => {
    const first = setup()
    const second = setup()
    current = first
    const fake = installFakeGanTimer()
    await first.timer.connect()

    fake.send(GAN_RAW.HANDS_ON)

    expect(first.events).toEqual([{ state: 'handsOn' }])
    expect(second.events).toEqual([])
  })

  it('stops calling a listener after it unsubscribes', async () => {
    current = setup()
    const fake = installFakeGanTimer()
    await current.timer.connect()
    const listener = vi.fn()
    const unsubscribe = current.timer.onEvent(listener)

    fake.send(GAN_RAW.HANDS_ON)
    unsubscribe()
    fake.send(GAN_RAW.GET_SET)

    expect(listener).toHaveBeenCalledExactlyOnceWith({ state: 'handsOn' })
  })

  it('does nothing when disconnecting before any connect', async () => {
    await expect(setup().timer.disconnect()).resolves.toBeUndefined()
  })
})

describe('GAN timer driver', () => {
  it('decodes every state and the stopped time', async () => {
    current = setup()
    const fake = installFakeGanTimer()
    await current.timer.connect()

    fake.send(GAN_RAW.HANDS_ON)
    fake.send(GAN_RAW.HANDS_OFF)
    fake.send(GAN_RAW.GET_SET)
    fake.send(GAN_RAW.RUNNING)
    fake.send(GAN_RAW.STOPPED, { min: 1, sec: 2, ms: 345 })
    fake.send(GAN_RAW.FINISHED)
    fake.send(GAN_RAW.RESET)

    expect(current.events).toEqual([
      { state: 'handsOn' },
      { state: 'handsOff' },
      { state: 'getSet' },
      { state: 'running' },
      { state: 'stopped', time: 62345 },
      { state: 'finished' },
      { state: 'reset' }
    ])
  })

  it('reads milliseconds as little endian', async () => {
    current = setup()
    const fake = installFakeGanTimer()
    await current.timer.connect()

    fake.send(GAN_RAW.STOPPED, { min: 0, sec: 9, ms: 999 })

    expect(current.events).toEqual([{ state: 'stopped', time: 9999 }])
  })

  it('keeps the connection and still reports a packet with a bad checksum, like cstimer', async () => {
    current = setup()
    const fake = installFakeGanTimer()
    await current.timer.connect()
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})

    const bad = ganPacket(GAN_RAW.HANDS_ON)
    bad[bad.length - 1]! ^= 0xff
    fake.sendRaw(bad)
    fake.send(GAN_RAW.GET_SET)

    expect(current.events).toEqual([{ state: 'handsOn' }, { state: 'getSet' }])
    expect(log).toHaveBeenCalled()
    log.mockRestore()
  })

  it('reports an unknown state byte as disconnected', async () => {
    current = setup()
    const fake = installFakeGanTimer()
    await current.timer.connect()

    fake.send(42)

    expect(current.events).toEqual([{ state: 'disconnected' }])
  })

  it('reports disconnected and a disconnect event when the timer turns off', async () => {
    current = setup()
    const fake = installFakeGanTimer()
    await current.timer.connect()

    fake.powerOff()
    await flush()

    expect(current.events).toEqual([{ state: 'disconnected' }])
    expect(current.disconnected).toHaveBeenCalledTimes(1)
  })

  it('emits nothing when the app disconnects on purpose', async () => {
    current = setup()
    const fake = installFakeGanTimer()
    await current.timer.connect()

    await current.timer.disconnect()

    expect(fake.server.connected).toBe(false)
    expect(current.events).toEqual([])
    expect(current.disconnected).not.toHaveBeenCalled()
  })
})

describe('QiYi timer driver', () => {
  const HELLO_V1 = [0, 0, 0, 0, 0, 33, 8, 0, 1, 5, 90]
  const HELLO_V2 = [0, 0, 0, 0, 0, 36, 5, 0, 4, 77, 20]
  const macBytesReversed = (mac: string) =>
    mac
      .split(':')
      .map((part) => parseInt(part, 16))
      .reverse()

  async function connectQiyi(options: Parameters<typeof installFakeQiyiTimer>[0] = {}, mac: string | null = null) {
    current = setup(vi.fn(async (request: MacRequest) => mac ?? request.suggestedMac))
    const fake = installFakeQiyiTimer(options)
    await current.timer.connect()
    return { fake, ctx: current }
  }

  it('asks for the MAC with the address cstimer derives from the name, then says hello with it', async () => {
    const { fake, ctx } = await connectQiyi({ name: 'QY-Timer-AB12' })

    expect(ctx.requestMac).toHaveBeenCalledWith({ deviceName: 'QY-Timer-AB12', suggestedMac: 'CC:A1:00:00:AB:12' })
    const [hello] = fake.messages()
    expect(hello).toMatchObject({ sendSN: 1, ackSN: 0, cmd: 1, crcOk: true })
    expect(hello!.data).toEqual([...HELLO_V1, ...macBytesReversed('CC:A1:00:00:AB:12')])
    expect(fake.read.startNotifications).toHaveBeenCalled()
  })

  it('uses the MAC the user typed', async () => {
    const { fake } = await connectQiyi({ name: 'QY-Timer-AB12' }, 'cc-a1-12-34-ab-12')

    expect(fake.messages()[0]!.data.slice(11)).toEqual(macBytesReversed('CC:A1:12:34:AB:12'))
  })

  it('sends the V2 hello to a QY-Timer-V2', async () => {
    const { fake, ctx } = await connectQiyi({ name: 'QY-Timer-V2-C3D4' })

    expect(ctx.requestMac).toHaveBeenCalledWith({ deviceName: 'QY-Timer-V2-C3D4', suggestedMac: 'CC:A1:00:00:C3:D4' })
    expect(fake.messages()[0]!.data).toEqual([...HELLO_V2, ...macBytesReversed('CC:A1:00:00:C3:D4')])
  })

  it('suggests the adapter MAC prefix for a QY-Adapter', async () => {
    const { ctx } = await connectQiyi({ name: 'QY-Adapter-0F1E' })

    expect(ctx.requestMac).toHaveBeenCalledWith({ deviceName: 'QY-Adapter-0F1E', suggestedMac: 'CC:A8:00:00:0F:1E' })
  })

  it('skips the MAC request when the timer advertises its MAC', async () => {
    const { fake, ctx } = await connectQiyi({ name: 'QY-Timer-AB12', advertisedMac: 'CC:A1:55:66:AB:12' })

    expect(ctx.requestMac).not.toHaveBeenCalled()
    expect(fake.messages()[0]!.data.slice(11)).toEqual(macBytesReversed('CC:A1:55:66:AB:12'))
  })

  it('rejects as cancelled without saying hello when the MAC request is cancelled', async () => {
    current = setup(vi.fn(async () => null))
    const fake = installFakeQiyiTimer()

    const error = await current.timer.connect().catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ConnectCancelledError)
    expect(error).toMatchObject({ reason: 'mac' })
    await flush()
    expect(fake.write.writes).toEqual([])
    expect(fake.server.connected).toBe(false)
  })

  it('reconnects the same timer without asking again, like cstimer', async () => {
    current = setup(vi.fn(async (request: MacRequest) => request.suggestedMac))
    installFakeQiyiTimer({ name: 'QY-Timer-AB12' })
    await current.timer.connect()
    await current.timer.disconnect()

    const again = installFakeQiyiTimer({ name: 'QY-Timer-AB12' })
    await current.timer.connect()

    expect(current.requestMac).toHaveBeenCalledTimes(1)
    expect(again.messages()[0]!.data.slice(11)).toEqual(macBytesReversed('CC:A1:00:00:AB:12'))
  })

  it('asks again for a second QiYi timer instead of reusing the first MAC', async () => {
    current = setup(vi.fn(async (request: MacRequest) => request.suggestedMac))
    installFakeQiyiTimer({ name: 'QY-Timer-AB12' })
    await current.timer.connect()
    await current.timer.disconnect()

    const second = installFakeQiyiTimer({ name: 'QY-Timer-CD34' })
    await current.timer.connect()

    expect(current.requestMac).toHaveBeenCalledTimes(2)
    expect(second.messages()[0]!.data.slice(11)).toEqual(macBytesReversed('CC:A1:00:00:CD:34'))
  })

  it('decodes every status with its time', async () => {
    const { fake, ctx } = await connectQiyi()

    fake.sendStatus(QIYI_RAW.IDLE)
    fake.sendStatus(QIYI_RAW.INSPECTION)
    fake.sendStatus(QIYI_RAW.GET_SET)
    fake.sendStatus(QIYI_RAW.RUNNING, 120)
    fake.sendStatus(QIYI_RAW.FINISHED, 8765)
    fake.sendStatus(QIYI_RAW.STOPPED, 8765)
    fake.sendStatus(QIYI_RAW.DISCONNECT)

    expect(ctx.events).toEqual([
      { state: 'idle', time: 0 },
      { state: 'inspection', time: 0 },
      { state: 'getSet', time: 0 },
      { state: 'running', time: 120 },
      { state: 'finished', time: 8765 },
      { state: 'stopped', time: 8765 },
      { state: 'disconnected', time: 0 }
    ])
  })

  it('reassembles a message split across notifications or packed in one', async () => {
    const { fake, ctx } = await connectQiyi()
    const msg = qiyiMessage(7, 1, 0x1003, [4, 4, 0, 5, QIYI_RAW.STOPPED, 0, 1, 0x86, 0xa0])

    fake.sendFrames(qiyiFrames(msg, 1))
    fake.sendFrames(qiyiFrames(msg, 2))

    expect(ctx.events).toEqual([
      { state: 'stopped', time: 100000 },
      { state: 'stopped', time: 100000 }
    ])
  })

  it('reports a recorded time with inspection and acknowledges it', async () => {
    const { fake, ctx } = await connectQiyi()

    fake.sendRecord(12345, 9000)
    await flush()

    expect(ctx.events).toEqual([{ state: 'stopped', time: 12345, inspectionTime: 9000 }])
    expect(fake.messages()[1]).toMatchObject({ cmd: 0x1003, ackSN: 100, sendSN: 2, data: [0], crcOk: true })
  })

  it('drops a message with a bad checksum', async () => {
    const { fake, ctx } = await connectQiyi()
    const msg = qiyiMessage(7, 1, 0x1003, [4, 4, 0, 5, QIYI_RAW.GET_SET, 0, 0, 0, 0])
    msg[msg.length - 1]! ^= 0xff

    fake.sendFrames(qiyiFrames(msg))

    expect(ctx.events).toEqual([])
  })
})
