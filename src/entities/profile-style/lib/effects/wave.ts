import { clamp, easeIn, overshoot, phase } from './curves'
import { fadeOverText, paint, traceSticker } from './paint'
import { readColors, type Effect } from './scene'

const DURATION = 1700
const LIFE = 0.62
const SLOPE = 0.7

export const wave: Effect = (scene) => {
  const { width, artHeight } = scene
  const { accents, ink, body } = readColors(scene)
  const tones = [...accents, ink]
  const cell = clamp(Math.min(width, artHeight) / 6, 15, 36)
  const columns = Math.ceil(width / cell)
  const rows = Math.ceil(artHeight / cell)
  const length = columns + rows * SLOPE
  const pick = () => tones[Math.floor(Math.random() * tones.length)]

  const cells = Array.from({ length: columns * rows }, (_, index) => {
    const column = index % columns
    const row = Math.floor(index / columns)
    return {
      x: (column + 0.5) * cell,
      y: (row + 0.5) * cell,
      start: (column + row * SLOPE) / length,
      colors: [pick(), pick(), accents[Math.floor(column / 3) % accents.length]]
    }
  })

  return paint(scene, DURATION, fadeOverText(scene, 0), (context, progress) => {
    for (const { x, y, start, colors } of cells) {
      const life = (progress * (1 + LIFE) - start) / LIFE
      if (life <= 0 || life >= 1) continue

      const flip = phase(life, 0.24, 0.38) + phase(life, 0.46, 0.6)
      const scale = overshoot(phase(life, 0, 0.2)) * (1 - easeIn(phase(life, 0.76, 1)))

      context.save()
      context.translate(x, y)
      context.scale(scale, scale)
      context.fillStyle = body
      context.fillRect(-cell / 2 - 0.4, -cell / 2 - 0.4, cell + 0.8, cell + 0.8)
      context.scale(Math.abs(Math.cos(flip * Math.PI)), 1)
      context.fillStyle = colors[Math.round(flip)]
      traceSticker(context, cell * 0.84)
      context.fill()
      context.restore()
    }
  })
}
