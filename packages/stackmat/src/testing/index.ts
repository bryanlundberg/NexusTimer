import { vi } from 'vitest'

export const STACKMAT_BAUD = 1200
export const MOYU_BAUD = 8000

export interface StackmatPacketOptions {
  head?: string
  digits?: 5 | 6
}

export function stackmatPacket(timeMs: number, options: StackmatPacketOptions = {}): string {
  const { head = 'I', digits = 6 } = options
  const minutes = Math.floor(timeMs / 60000)
  const seconds = Math.floor(timeMs / 1000) % 60
  const millis = timeMs % 1000
  const fraction = digits === 6 ? String(millis).padStart(3, '0') : String(Math.floor(millis / 10)).padStart(2, '0')
  const numbers = `${minutes}${String(seconds).padStart(2, '0')}${fraction}`
  const checksum = 64 + [...numbers].reduce((sum, digit) => sum + Number(digit), 0)
  return `${head}${numbers}${String.fromCharCode(checksum)}\n\r`
}

export function stackmatBits(packet: string, gapBits = 20): number[] {
  const bits: number[] = Array(gapBits).fill(1)
  for (const char of packet) {
    const code = char.charCodeAt(0)
    bits.push(0)
    for (let i = 0; i < 8; i++) bits.push((code >> i) & 1)
    bits.push(1)
  }
  return [...bits, ...Array(gapBits).fill(1)]
}

export function moyuBits(timeMs: number, gapBits = 20): number[] {
  const bits: number[] = Array(gapBits).fill(0)
  const digits = String(timeMs).padStart(6, '0').split('').reverse().map(Number)
  for (const digit of digits) {
    for (let j = 0; j < 4; j++) bits.push(0, 1, (digit >> j) & 1)
  }
  return [...bits, ...Array(gapBits).fill(0)]
}

export interface SignalOptions {
  sampleRate?: number
  baud?: number
  amplitude?: number
  invert?: boolean
}

export function bitsToSamples(bits: number[], options: SignalOptions = {}): Float32Array {
  const { sampleRate = 48000, baud = STACKMAT_BAUD, amplitude = 0.8, invert = false } = options
  const perBit = sampleRate / baud
  const samples = new Float32Array(Math.round(bits.length * perBit))
  for (let i = 0; i < samples.length; i++) {
    const bit = bits[Math.min(bits.length - 1, Math.floor(i / perBit))] ?? 0
    samples[i] = (bit === 1) !== invert ? amplitude : -amplitude
  }
  return samples
}

interface FakeNode {
  onaudioprocess: ((event: { inputBuffer: { getChannelData: (channel: number) => Float32Array } }) => void) | null
  connect: ReturnType<typeof vi.fn>
  disconnect: ReturnType<typeof vi.fn>
}

export interface FakeMicrophone {
  getUserMedia: ReturnType<typeof vi.fn>
  enumerateDevices: ReturnType<typeof vi.fn>
  contexts: FakeAudioContext[]
  tracks: Array<{ stop: ReturnType<typeof vi.fn> }>
  listening: () => boolean
  play: (samples: Float32Array) => void
  sendTime: (timeMs: number, options?: StackmatPacketOptions & SignalOptions & { repeat?: number }) => void
  sendMoyuTime: (timeMs: number, options?: SignalOptions & { repeat?: number }) => void
  unplug: () => void
}

class FakeAudioContext {
  state: string
  destination = {}
  node: FakeNode | null = null
  resume = vi.fn(async () => {
    this.state = 'running'
  })
  close = vi.fn(async () => {
    this.state = 'closed'
  })

  constructor(
    public sampleRate: number,
    initialState: string
  ) {
    this.state = initialState
  }

  createMediaStreamSource() {
    return { connect: vi.fn(), disconnect: vi.fn() }
  }

  createScriptProcessor(): FakeNode {
    this.node = { onaudioprocess: null, connect: vi.fn(), disconnect: vi.fn() }
    return this.node
  }
}

export interface FakeMicrophoneOptions {
  sampleRate?: number
  contextState?: 'running' | 'suspended'
  permission?: 'granted' | 'denied'
  devices?: Array<{ deviceId: string; label: string }>
}

export function installFakeMicrophone(options: FakeMicrophoneOptions = {}): FakeMicrophone {
  const { sampleRate = 48000, contextState = 'running', permission = 'granted', devices = [] } = options
  const contexts: FakeAudioContext[] = []
  const tracks: FakeMicrophone['tracks'] = []

  const AudioContext = function (this: unknown) {
    const context = new FakeAudioContext(sampleRate, contextState)
    contexts.push(context)
    return context
  }
  Object.defineProperty(globalThis, 'AudioContext', { configurable: true, writable: true, value: AudioContext })

  const getUserMedia = vi.fn(async () => {
    if (permission === 'denied') throw new DOMException('Permission denied', 'NotAllowedError')
    const track = { stop: vi.fn() }
    tracks.push(track)
    return { getTracks: () => [track] }
  })
  const enumerateDevices = vi.fn(async () => [
    ...devices.map((device) => ({ ...device, kind: 'audioinput' })),
    { deviceId: 'speaker', label: 'Speaker', kind: 'audiooutput' }
  ])
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia, enumerateDevices }
  })

  const activeNode = () => {
    const context = contexts.at(-1)
    return context && context.state !== 'closed' ? context.node : null
  }

  const play = (samples: Float32Array) => {
    const node = activeNode()
    if (!node?.onaudioprocess) return
    for (let i = 0; i < samples.length; i += 1024) {
      const chunk = samples.subarray(i, i + 1024)
      node.onaudioprocess({ inputBuffer: { getChannelData: () => chunk } })
    }
  }

  return {
    getUserMedia,
    enumerateDevices,
    contexts,
    tracks,
    listening: () => !!activeNode()?.onaudioprocess && tracks.some((track) => track.stop.mock.calls.length === 0),
    play,
    sendTime: (timeMs, { repeat = 1, ...signal } = {}) => {
      const bits = stackmatBits(stackmatPacket(timeMs, signal))
      for (let i = 0; i < repeat; i++) play(bitsToSamples(bits, { sampleRate, ...signal }))
    },
    sendMoyuTime: (timeMs, { repeat = 1, ...signal } = {}) => {
      const bits = moyuBits(timeMs)
      for (let i = 0; i < repeat; i++) play(bitsToSamples(bits, { sampleRate, baud: MOYU_BAUD, ...signal }))
    },
    unplug: () => play(new Float32Array(Math.round(sampleRate * 0.2)))
  }
}

export function uninstallFakeMicrophone(): void {
  Reflect.deleteProperty(navigator, 'mediaDevices')
  Reflect.deleteProperty(globalThis, 'AudioContext')
}
