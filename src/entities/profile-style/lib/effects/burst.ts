import { between, clamp, easeOut, phase } from './curves'
import { drawPiece, fadeOverText, paint } from './paint'
import { readColors, type Effect } from './scene'

const DURATION = 1600
const FULL_CIRCLE = Math.PI * 2

export const burst: Effect = (scene) => {
  const { width, artHeight, avatar, center } = scene
  const { x, y, radius, outer } = center
  const { accents, ink, body } = readColors(scene)
  const tones = [...accents, ink]
  const reachX = clamp(width * 0.56, outer * 1.6, 560)
  const reachY = Math.max(y, artHeight * 0.5)
  const fall = artHeight * 0.75
  const size = clamp(radius * 0.3, 9, 22)

  const stickers = Array.from({ length: Math.round(clamp(width / 6, 42, 90)) }, (_, index) => {
    const angle = -Math.PI / 2 + between(-2.3, 2.3)
    const reach = between(0.42, 1.08)
    return {
      delay: 0.08 + (index % 3) * 0.05 + between(0, 0.06),
      toX: Math.cos(angle) * reachX * reach,
      toY: Math.sin(angle) * reachY * reach,
      size: size * between(0.7, 1.25),
      turn: between(-5, 5),
      flip: between(3, 9),
      gone: between(0.8, 1),
      color: tones[index % tones.length]
    }
  })

  const kick = avatar?.animate({ scale: [1, 0.9, 1.09, 0.98, 1] }, { duration: 460, easing: 'ease-out' })
  const pieces = paint(scene, DURATION, fadeOverText(scene), (context, progress) => {
    const pop = phase(progress, 0.05, 0.34)
    if (pop > 0 && pop < 1) {
      context.globalAlpha = 1 - pop
      context.strokeStyle = accents[0]
      context.lineWidth = 9 * (1 - pop) + 1
      context.beginPath()
      context.arc(x, y, outer * (0.9 + easeOut(pop) * 0.9), 0, FULL_CIRCLE)
      context.stroke()
      context.globalAlpha = 1
    }

    for (const { delay, toX, toY, size, turn, flip, gone, color } of stickers) {
      const age = (progress * DURATION) / 1000 - delay
      if (age <= 0) continue
      const flight = 1 - Math.exp(-5 * age)
      const scale = phase(age, 0, 0.12) * (1 - phase(progress, gone - 0.2, gone))

      context.save()
      context.translate(x + toX * flight, y + toY * flight + fall * age * age)
      context.rotate(turn * flight + age)
      context.scale(scale, scale * (0.25 + 0.75 * Math.abs(Math.cos(age * flip))))
      drawPiece(context, size, color, body)
      context.restore()
    }
  })

  return { ...pieces, animations: kick ? [...pieces.animations, kick] : pieces.animations }
}
