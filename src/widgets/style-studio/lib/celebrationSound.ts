let context: AudioContext | null = null

const SUB = 73.42
const PAD = [146.83, 220, 293.66, 369.99]
const RUN = [587.33, 739.99, 880, 1174.66, 1479.98, 1760]
const CROWN = [1174.66, 1479.98, 1760, 2349.32]
const BELL_PARTIALS = [
  [1, 1],
  [2.76, 0.28],
  [5.4, 0.08]
] as const

export const RISER_SECONDS = 0.3

export function primeCelebrationSound() {
  if (typeof AudioContext === 'undefined') return
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume().catch(() => {})
}

const envelope = (audio: BaseAudioContext, start: number, attack: number, length: number, level: number) => {
  const gain = audio.createGain()
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(level, start + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  return gain
}

const bell = (audio: BaseAudioContext, out: AudioNode, note: number, start: number, length: number, level: number) => {
  const shape = envelope(audio, start, 0.006, length, level)
  shape.connect(out)
  for (const [ratio, weight] of BELL_PARTIALS) {
    const tone = audio.createOscillator()
    const share = audio.createGain()
    tone.frequency.value = note * ratio
    share.gain.value = weight
    tone.connect(share).connect(shape)
    tone.start(start)
    tone.stop(start + length)
  }
}

const air = (audio: BaseAudioContext, length: number) => {
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1
  const source = audio.createBufferSource()
  source.buffer = buffer
  return source
}

const riser = (audio: BaseAudioContext, out: AudioNode, start: number) => {
  const band = audio.createBiquadFilter()
  band.type = 'bandpass'
  band.Q.value = 1.4
  band.frequency.setValueAtTime(500, start)
  band.frequency.exponentialRampToValueAtTime(6000, start + RISER_SECONDS)
  const source = air(audio, RISER_SECONDS + 0.05)
  source
    .connect(band)
    .connect(envelope(audio, start, RISER_SECONDS * 0.9, RISER_SECONDS + 0.04, 0.22))
    .connect(out)
  source.start(start)
}

const impact = (audio: BaseAudioContext, out: AudioNode, start: number) => {
  const drum = audio.createOscillator()
  drum.frequency.setValueAtTime(SUB * 2.4, start)
  drum.frequency.exponentialRampToValueAtTime(SUB * 0.7, start + 0.22)
  drum.connect(envelope(audio, start, 0.004, 0.65, 0.8)).connect(out)
  drum.start(start)
  drum.stop(start + 0.7)

  const high = audio.createBiquadFilter()
  high.type = 'highpass'
  high.frequency.value = 3500
  const splash = air(audio, 1.3)
  splash
    .connect(high)
    .connect(envelope(audio, start, 0.004, 1.2, 0.12))
    .connect(out)
  splash.start(start)
}

const pad = (audio: BaseAudioContext, out: AudioNode, start: number) => {
  const warmth = audio.createBiquadFilter()
  warmth.type = 'lowpass'
  warmth.frequency.setValueAtTime(400, start)
  warmth.frequency.exponentialRampToValueAtTime(2600, start + 0.5)
  warmth.frequency.exponentialRampToValueAtTime(500, start + 3)
  warmth.connect(envelope(audio, start, 0.05, 3.2, 0.09)).connect(out)
  for (const note of PAD) {
    for (const detune of [-7, 7]) {
      const voice = audio.createOscillator()
      voice.type = 'sawtooth'
      voice.frequency.value = note
      voice.detune.value = detune
      voice.connect(warmth)
      voice.start(start)
      voice.stop(start + 3.2)
    }
  }
}

export function scoreCelebration(audio: BaseAudioContext, start: number) {
  const limiter = audio.createDynamicsCompressor()
  limiter.threshold.value = -14
  limiter.ratio.value = 10
  const volume = audio.createGain()
  volume.gain.value = 0.5
  volume.connect(limiter).connect(audio.destination)

  const open = start + RISER_SECONDS
  riser(audio, volume, start)
  impact(audio, volume, open)
  pad(audio, volume, open)
  RUN.forEach((note, index) => bell(audio, volume, note, open + 0.04 + index * 0.075, 1.2, 0.16))
  CROWN.forEach((note) => bell(audio, volume, note, open + 0.52, 2.6, 0.1))
}

export function playCelebration() {
  if (context) scoreCelebration(context, context.currentTime + 0.01)
}
