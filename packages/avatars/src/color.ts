import type { AvatarTime } from '@nexustimer/contracts'

type Rgb = readonly [number, number, number]

const rgb = (hex: string): Rgb => {
  const value = parseInt(hex.slice(1), 16)
  return [value >> 16, (value >> 8) & 255, value & 255]
}

const hex = (channels: Rgb) => `#${channels.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`

export function mix(from: string, to: string, t: number) {
  const [r, g, b] = rgb(from)
  const [r2, g2, b2] = rgb(to)
  return hex([r + (r2 - r) * t, g + (g2 - g) * t, b + (b2 - b) * t])
}

const LIGHT: Record<AvatarTime, { filter: Rgb; haze: string; amount: number }> = {
  dawn: { filter: [1, 0.88, 0.96], haze: '#f3a5c0', amount: 0.2 },
  day: { filter: [1, 1, 1], haze: '#ffffff', amount: 0 },
  sunset: { filter: [1, 0.78, 0.78], haze: '#b8407c', amount: 0.17 },
  night: { filter: [0.56, 0.66, 0.96], haze: '#1c2a70', amount: 0.17 }
}

export function relight(color: string, time: AvatarTime) {
  const { filter, haze, amount } = LIGHT[time]
  const [r, g, b] = rgb(color)
  return mix(hex([r * filter[0], g * filter[1], b * filter[2]]), haze, amount)
}
