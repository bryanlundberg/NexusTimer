import { vi } from 'vitest'

export const GAN_TIMER_SERVICE = '0000fff0-0000-1000-8000-00805f9b34fb'
export const GAN_TIMER_TIME_CHARACTERISTIC = '0000fff2-0000-1000-8000-00805f9b34fb'
export const GAN_TIMER_STATE_CHARACTERISTIC = '0000fff5-0000-1000-8000-00805f9b34fb'

export const STATE = {
  DISCONNECT: 0,
  GET_SET: 1,
  HANDS_OFF: 2,
  RUNNING: 3,
  STOPPED: 4,
  IDLE: 5,
  HANDS_ON: 6,
  FINISHED: 7
} as const

export function crc16CcittFalse(bytes: Uint8Array): number {
  let crc = 0xffff
  for (const byte of bytes) {
    crc ^= byte << 8
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff
  }
  return crc
}

export function ganTimerPacket(state: number, time?: { min: number; sec: number; ms: number }): Uint8Array {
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

class FakeCharacteristic extends EventTarget {
  value: DataView | null = null
  startNotifications = vi.fn(async () => this)
  stopNotifications = vi.fn(async () => this)
  readValue = vi.fn(async () => new DataView(new ArrayBuffer(16)))

  emit(bytes: Uint8Array) {
    const buffer = new ArrayBuffer(bytes.length)
    new Uint8Array(buffer).set(bytes)
    this.value = new DataView(buffer)
    this.dispatchEvent(new Event('characteristicvaluechanged'))
  }
}

export interface FakeGanTimer {
  requestDevice: ReturnType<typeof vi.fn>
  device: EventTarget
  server: { connected: boolean; disconnect: ReturnType<typeof vi.fn> }
  state: FakeCharacteristic
  send: (state: number, time?: { min: number; sec: number; ms: number }) => void
  sendRaw: (bytes: Uint8Array) => void
  powerOff: () => void
}

export function installFakeGanTimer(options: { services?: string[] } = {}): FakeGanTimer {
  const services = options.services ?? [GAN_TIMER_SERVICE]
  const state = new FakeCharacteristic()
  const time = new FakeCharacteristic()
  const device = new EventTarget() as EventTarget & { gatt: unknown; name: string }
  const server = {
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
      if (!services.includes(uuid)) {
        throw new DOMException(`No Services matching UUID ${uuid} found in Device.`, 'NotFoundError')
      }
      return {
        getCharacteristic: vi.fn(async (chr: string) => {
          if (chr === GAN_TIMER_STATE_CHARACTERISTIC) return state
          if (chr === GAN_TIMER_TIME_CHARACTERISTIC) return time
          throw new DOMException('No Characteristics matching UUID', 'NotFoundError')
        })
      }
    })
  }
  device.name = 'GAN-12345'
  device.gatt = { connect: server.connect }
  const requestDevice = vi.fn(async () => device)
  Object.defineProperty(navigator, 'bluetooth', { configurable: true, value: { requestDevice } })

  return {
    requestDevice,
    device,
    server,
    state,
    send: (s, t) => state.emit(ganTimerPacket(s, t)),
    sendRaw: (bytes) => state.emit(bytes),
    powerOff: () => {
      server.connected = false
      device.dispatchEvent(new Event('gattserverdisconnected'))
    }
  }
}

export function uninstallBluetooth() {
  Reflect.deleteProperty(navigator, 'bluetooth')
}
