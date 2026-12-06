let context: AudioContext | null = null

const PARTIALS = [
  [1, 1],
  [2.76, 0.3],
  [5.4, 0.1]
] as const

const C6 = 1046.5
const E6 = 1318.5
const G6 = 1568
const C7 = 2093
const E7 = 2637

export function primeEventAudio() {
  if (typeof window === 'undefined' || typeof AudioContext === 'undefined') return null
  context ??= new AudioContext()
  if (context.state === 'suspended') void context.resume()
  return context
}

function bell(ctx: AudioContext, frequency: number, start: number, duration: number, level: number) {
  const out = ctx.createGain()
  out.gain.setValueAtTime(0.0001, start)
  out.gain.exponentialRampToValueAtTime(level, start + 0.008)
  out.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  out.connect(ctx.destination)

  for (const [ratio, weight] of PARTIALS) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = frequency * ratio
    gain.gain.value = weight
    osc.connect(gain).connect(out)
    osc.start(start)
    osc.stop(start + duration)
  }
}

export function playCheckInChime() {
  const ctx = primeEventAudio()
  if (!ctx) return
  const start = ctx.currentTime + 0.02
  ;[C6, E6, G6, C7].forEach((note, i) => bell(ctx, note, start + i * 0.085, 1.3, 0.12))
}

export function playUnlockFanfare() {
  const ctx = primeEventAudio()
  if (!ctx) return
  const start = ctx.currentTime + 0.02
  ;[C6, E6, G6, C7, E7].forEach((note, i) => bell(ctx, note, start + i * 0.07, 1.1, 0.1))
  ;[C6, E6, G6, C7].forEach((note) => bell(ctx, note, start + 0.45, 2.6, 0.07))
  ;[E7, C7 * 1.5, E7].forEach((note, i) => bell(ctx, note, start + 0.75 + i * 0.12, 0.9, 0.05))
}
