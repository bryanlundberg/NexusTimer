import type { EffectRun } from './scene'

export type Context = CanvasRenderingContext2D

export const TAU = Math.PI * 2

export const many = <T>(count: number, make: (index: number) => T) =>
  Array.from({ length: Math.round(count) }, (_, index) => make(index))

export const mix = (from: number, to: number, part: number) => from + (to - from) * part

export const pale = (color: string, percent: number) => `color-mix(in oklab, ${color} ${100 - percent}%, white)`

export const dark = (color: string, percent: number) => `color-mix(in oklab, ${color} ${100 - percent}%, black)`

export const clear = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, transparent)`

export const circle = (context: Context, x: number, y: number, radius: number) => {
  context.beginPath()
  context.arc(x, y, Math.max(0, radius), 0, TAU)
}

export const dot = (context: Context, x: number, y: number, radius: number) => {
  circle(context, x, y, radius)
  context.fill()
}

export const glow = (context: Context, x: number, y: number, radius: number, color: string) => {
  const light = context.createRadialGradient(x, y, 0, x, y, radius)
  light.addColorStop(0, color)
  light.addColorStop(0.4, clear(color, 38))
  light.addColorStop(1, clear(color, 0))
  context.fillStyle = light
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

export const join = (run: EffectRun, ...extra: (Animation | undefined)[]): EffectRun => ({
  ...run,
  animations: [...run.animations, ...extra.filter((animation) => !!animation)]
})
