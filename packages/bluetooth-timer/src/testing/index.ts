import { createCipheriv, createDecipheriv } from 'node:crypto'
import { vi } from 'vitest'

export const GAN_SERVICE = '0000fff0-0000-1000-8000-00805f9b34fb'
export const GAN_STATE_CHARACTERISTIC = '0000fff5-0000-1000-8000-00805f9b34fb'
export const QIYI_SERVICE = '0000fd50-0000-1000-8000-00805f9b34fb'
export const QIYI_WRITE = '00000001-0000-1001-8001-00805f9b07d0'
export const QIYI_READ = '00000002-0000-1001-8001-00805f9b07d0'
export const QIYI_CIC = 0x0504

export const GAN_RAW = { GET_SET: 1, HANDS_OFF: 2, RUNNING: 3, STOPPED: 4, RESET: 5, HANDS_ON: 6, FINISHED: 7 }
export const QIYI_RAW = { IDLE: 0, INSPECTION: 1, GET_SET: 2, RUNNING: 3, FINISHED: 4, STOPPED: 5, DISCONNECT: 6 }

export function crc16CcittFalse(bytes: ArrayLike<number>): number {
  let crc = 0xffff
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i]! << 8
    for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
  }
  return crc
}

export function crc16Modbus(bytes: ArrayLike<number>): number {
  let crc = 0xffff
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i]!
    for (let j = 0; j < 8; j++) crc = crc & 1 ? (crc >> 1) ^ 0xa001 : crc >> 1
  }
  return crc
}

const QIYI_KEY = Buffer.alloc(16, 0x77)

export const aesEncryptBlock = (block: number[], key: Buffer = QIYI_KEY) => {
  const cipher = createCipheriv('aes-128-ecb', key, null).setAutoPadding(false)
  return [...Buffer.concat([cipher.update(Buffer.from(block)), cipher.final()])]
}

export const aesDecryptBlock = (block: number[], key: Buffer = QIYI_KEY) => {
  const decipher = createDecipheriv('aes-128-ecb', key, null).setAutoPadding(false)
  return [...Buffer.concat([decipher.update(Buffer.from(block)), decipher.final()])]
}

export function ganPacket(state: number, time?: { min: number; sec: number; ms: number }): Uint8Array {
  const body = time ? [state, time.min, time.sec, time.ms & 0xff, time.ms >> 8] : [state]
  const bytes = new Uint8Array(3 + body.length + 2)
  bytes[0] = 0xfe
  bytes[1] = bytes.length
  bytes[2] = 0x01
  bytes.set(body, 3)
  const crc = crc16CcittFalse(bytes.subarray(2, bytes.length - 2))
  bytes[bytes.length - 2] = crc & 0xff
  bytes[bytes.length - 1] = crc >> 8
  return bytes
}

const u32 = (n: number) => [(n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff]

export function qiyiMessage(sendSN: number, ackSN: number, cmd: number, data: number[]): number[] {
  const msg = [...u32(sendSN), ...u32(ackSN), cmd >> 8, cmd & 0xff, data.length >> 8, data.length & 0xff, ...data]
  const crc = crc16Modbus(msg)
  return [...msg, crc >> 8, crc & 0xff]
}

export function qiyiFrames(msg: number[], blocksPerFrame = 1): Uint8Array[] {
  const blocks: number[][] = []
  for (let i = 0; i < msg.length; i += 16) {
    const block = msg.slice(i, i + 16)
    while (block.length < 16) block.push(1)
    blocks.push(aesEncryptBlock(block))
  }
  const frames: Uint8Array[] = []
  for (let i = 0; i < blocks.length; i += blocksPerFrame) {
    const header = i === 0 ? [0x00, msg.length + 2, 0x40, 0x00] : [i / blocksPerFrame]
    frames.push(new Uint8Array([...header, ...blocks.slice(i, i + blocksPerFrame).flat()]))
  }
  return frames
}

export interface QiyiDecodedMessage {
  sendSN: number
  ackSN: number
  cmd: number
  data: number[]
  crcOk: boolean
}

export function decodeQiyiWrites(writes: Uint8Array[]): QiyiDecodedMessage[] {
  const messages: QiyiDecodedMessage[] = []
  let length = 0
  let payload: number[] = []
  const flush = () => {
    const msg = payload.slice(0, length)
    const at = (i: number) => msg[i] ?? 0
    const len = (at(10) << 8) | at(11)
    const body = msg.slice(0, len + 12)
    const crc = (at(len + 12) << 8) | at(len + 13)
    messages.push({
      sendSN: (at(0) << 24) | (at(1) << 16) | (at(2) << 8) | at(3),
      ackSN: (at(4) << 24) | (at(5) << 16) | (at(6) << 8) | at(7),
      cmd: (at(8) << 8) | at(9),
      data: msg.slice(12, len + 12),
      crcOk: crc16Modbus(body) === crc
    })
    payload = []
  }
  for (const frame of writes) {
    const bytes = [...frame]
    const blocks = bytes[0] === 0 ? bytes.slice(4) : bytes.slice(1)
    if (bytes[0] === 0) length = (bytes[1] ?? 0) - 2
    for (let i = 0; i < blocks.length; i += 16) payload.push(...aesDecryptBlock(blocks.slice(i, i + 16)))
    if (payload.length >= length) flush()
  }
  return messages
}

class FakeCharacteristic extends EventTarget {
  value: DataView | null = null
  startNotifications = vi.fn(async () => this)
  stopNotifications = vi.fn(async () => this)
  writes: Uint8Array[] = []
  writeValue = vi.fn(async (buffer: ArrayBuffer) => {
    this.writes.push(new Uint8Array(buffer.slice(0)))
  })

  constructor(public uuid: string) {
    super()
  }

  emit(bytes: Uint8Array) {
    const buffer = new ArrayBuffer(bytes.length)
    new Uint8Array(buffer).set(bytes)
    this.value = new DataView(buffer)
    this.dispatchEvent(new Event('characteristicvaluechanged'))
  }
}

type FakeDevice = EventTarget & {
  name: string
  gatt: FakeServer
  watchAdvertisements?: (options: { signal: AbortSignal }) => Promise<void>
}

interface FakeServer {
  connected: boolean
  connect: ReturnType<typeof vi.fn>
  disconnect: ReturnType<typeof vi.fn>
  getPrimaryService: ReturnType<typeof vi.fn>
  getPrimaryServices: ReturnType<typeof vi.fn>
}

function fakeDevice(name: string, services: Record<string, FakeCharacteristic[]>): FakeDevice {
  const device = new EventTarget() as FakeDevice
  const service = (uuid: string) => ({
    uuid,
    getCharacteristic: vi.fn(async (chr: string) => {
      const found = services[uuid]?.find((c) => c.uuid === chr)
      if (!found) throw new DOMException('No Characteristics matching UUID', 'NotFoundError')
      return found
    }),
    getCharacteristics: vi.fn(async () => services[uuid] ?? [])
  })
  const server: FakeServer = {
    connected: false,
    connect: vi.fn(async () => {
      server.connected = true
      return server
    }),
    disconnect: vi.fn(() => {
      if (!server.connected) return
      server.connected = false
      device.dispatchEvent(new Event('gattserverdisconnected'))
    }),
    getPrimaryService: vi.fn(async (uuid: string) => {
      if (!services[uuid]) throw new DOMException(`No Services matching UUID ${uuid} found in Device.`, 'NotFoundError')
      return service(uuid)
    }),
    getPrimaryServices: vi.fn(async () => Object.keys(services).map(service))
  }
  device.name = name
  device.gatt = server
  return device
}

export interface FakeBluetooth {
  requestDevice: ReturnType<typeof vi.fn>
  device: FakeDevice
  server: FakeServer
  powerOff: () => void
}

function install(device: FakeDevice, availability = true): FakeBluetooth {
  const requestDevice = vi.fn(async () => device)
  Object.defineProperty(navigator, 'bluetooth', {
    configurable: true,
    value: { requestDevice, getAvailability: vi.fn(async () => availability) }
  })
  return {
    requestDevice,
    device,
    server: device.gatt,
    powerOff: () => {
      device.gatt.connected = false
      device.dispatchEvent(new Event('gattserverdisconnected'))
    }
  }
}

export interface FakeGanTimer extends FakeBluetooth {
  state: FakeCharacteristic
  send: (state: number, time?: { min: number; sec: number; ms: number }) => void
  sendRaw: (bytes: Uint8Array) => void
}

export function installFakeGanTimer(options: { name?: string; services?: string[]; availability?: boolean } = {}) {
  const state = new FakeCharacteristic(GAN_STATE_CHARACTERISTIC)
  const services: Record<string, FakeCharacteristic[]> = {}
  for (const uuid of options.services ?? [GAN_SERVICE]) services[uuid] = uuid === GAN_SERVICE ? [state] : []
  const fake = install(fakeDevice(options.name ?? 'GAN-12345', services), options.availability)
  return {
    ...fake,
    state,
    send: (s: number, t?: { min: number; sec: number; ms: number }) => state.emit(ganPacket(s, t)),
    sendRaw: (bytes: Uint8Array) => state.emit(bytes)
  } satisfies FakeGanTimer
}

export interface FakeQiyiTimer extends FakeBluetooth {
  read: FakeCharacteristic
  write: FakeCharacteristic
  messages: () => QiyiDecodedMessage[]
  sendFrames: (frames: Uint8Array[]) => void
  sendStatus: (state: number, solveTime?: number) => void
  sendRecord: (solveTime: number, inspectTime?: number) => void
}

export function installFakeQiyiTimer(options: { name?: string; advertisedMac?: string } = {}): FakeQiyiTimer {
  const read = new FakeCharacteristic(QIYI_READ)
  const write = new FakeCharacteristic(QIYI_WRITE)
  const device = fakeDevice(options.name ?? 'QY-Timer-AB12', { [QIYI_SERVICE]: [write, read] })
  if (options.advertisedMac) {
    const bytes = options.advertisedMac
      .split(':')
      .map((part) => parseInt(part, 16))
      .reverse()
    device.watchAdvertisements = async () => {
      setTimeout(() => {
        device.dispatchEvent(Object.assign(new Event('advertisementreceived'), { manufacturerData: new Map() }))
        const manufacturerData = new Map([[QIYI_CIC, new DataView(new Uint8Array(bytes).buffer)]])
        device.dispatchEvent(Object.assign(new Event('advertisementreceived'), { manufacturerData }))
      }, 0)
    }
  }
  const fake = install(device)
  let sn = 100
  const sendFrames = (frames: Uint8Array[]) => frames.forEach((frame) => read.emit(frame))
  return {
    ...fake,
    read,
    write,
    messages: () => decodeQiyiWrites(write.writes),
    sendFrames,
    sendStatus: (state, solveTime = 0) =>
      sendFrames(qiyiFrames(qiyiMessage(sn++, 1, 0x1003, [4, 4, 0, 5, state, ...u32(solveTime)]))),
    sendRecord: (solveTime, inspectTime = 0) =>
      sendFrames(
        qiyiFrames(qiyiMessage(sn++, 1, 0x1003, [1, 1, 0, 12, 0, 0, 0, 0, ...u32(solveTime), ...u32(inspectTime)]))
      )
  }
}

export function uninstallBluetooth(): void {
  Reflect.deleteProperty(navigator, 'bluetooth')
}
