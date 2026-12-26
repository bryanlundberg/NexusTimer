import { easeInOut, phase } from './curves'
import { paint } from './paint'
import { readColors, type Effect } from './scene'

const DURATION = 1700
const TAILS = 24
const DIM_NEAR_TEXT = 0.65
const GLOWS = Array.from({ length: 9 }, (_, step) => [28 - step * 2.7, 0.01 + step * 0.004])

type Corner = readonly [x: number, y: number]

const cardEdge = (right: number, bottom: number, cut: number): Corner[] => [
  [1.5, 1.5],
  [right - 1.5, 1.5],
  [right - 1.5, bottom - 1.5 - cut],
  [right - 1.5 - cut, bottom - 1.5],
  [1.5, bottom - 1.5],
  [1.5, 1.5]
]

const coverTrack = (right: number, bottom: number, inset: number): Corner[] => [
  [inset, bottom],
  [inset, inset],
  [right - inset * 2.5, inset],
  [right - inset, inset * 2.5],
  [right - inset, bottom]
]

const glowOf = (color: string, radius: number) => {
  const glow = document.createElement('canvas')
  glow.width = glow.height = radius * 2
  const context = glow.getContext('2d')
  if (!context) return glow

  const fade = context.createRadialGradient(radius, radius, 0, radius, radius, radius)
  fade.addColorStop(0, 'rgb(0 0 0 / 0.55)')
  fade.addColorStop(0.45, 'rgb(0 0 0 / 0.17)')
  fade.addColorStop(1, 'rgb(0 0 0 / 0)')
  context.fillStyle = fade
  context.fillRect(0, 0, radius * 2, radius * 2)
  context.globalCompositeOperation = 'source-in'
  context.fillStyle = color
  context.fillRect(0, 0, radius * 2, radius * 2)
  return glow
}

export const chase: Effect = (scene) => {
  const { stage, width, height, artHeight } = scene
  const { accents, spark } = readColors(scene)
  const css = getComputedStyle(stage)
  const cut = parseFloat(css.getPropertyValue('--surface-cut'))
  const isCard = !Number.isNaN(cut)
  const corners = isCard ? cardEdge(width, height, cut) : coverTrack(width, height, 16)

  let lap = 0
  const sides = corners.slice(1).map((to, index) => {
    const from = corners[index]
    const start = lap
    lap += Math.hypot(to[0] - from[0], to[1] - from[1])
    return { from, to, start, end: lap }
  })
  const tail = lap * 0.42
  const halo = Math.round(Math.min(height * 0.42, 100))
  const glow = glowOf(accents[0], halo)

  const at = (distance: number): Corner => {
    const { from, to, start, end } = sides.find((side) => distance <= side.end) ?? sides[sides.length - 1]
    const part = (distance - start) / (end - start || 1)
    return [from[0] + (to[0] - from[0]) * part, from[1] + (to[1] - from[1]) * part]
  }

  const mask = isCard ? '' : `linear-gradient(black ${artHeight * 0.6}px, transparent ${artHeight}px)`

  return paint(scene, DURATION, mask, (context, progress) => {
    const head = easeInOut(progress) * (lap + tail)
    const [headX, headY] = at(Math.min(head, lap))

    const nearText = phase(headY, artHeight * 0.4, artHeight)
    context.globalAlpha = phase(head, 0, halo) * phase(lap + halo - head, 0, halo) * (1 - nearText * DIM_NEAR_TEXT)
    context.drawImage(glow, headX - halo, headY - halo)

    context.lineCap = 'round'
    context.lineJoin = 'round'
    for (let index = 0; index < TAILS; index++) {
      const closeness = index / TAILS
      const from = Math.max(0, head - tail * (1 - closeness))
      const to = Math.min(lap, head)
      if (to <= from) continue

      context.beginPath()
      context.moveTo(...at(from))
      for (const side of sides) if (side.end > from && side.end < to) context.lineTo(...side.to)
      context.lineTo(...at(to))

      context.strokeStyle = accents[0]
      for (const [spread, alpha] of index % 4 ? [] : GLOWS) {
        context.lineWidth = spread
        context.globalAlpha = alpha
        context.stroke()
      }

      context.strokeStyle = closeness > 0.8 ? spark : accents[closeness > 0.4 ? 0 : 1]
      context.lineWidth = isCard ? 3 : 4.5
      context.globalAlpha = 0.2
      context.stroke()
    }
  })
}
