import { between, clamp, phase } from '@/entities/profile-style/lib/effects/curves'
import { drawPiece, paint } from '@/entities/profile-style/lib/effects/paint'
import { readColors } from '@/entities/profile-style/lib/effects/scene'

const DURATION = 4200
const GRAVITY = 520
const DRAG = 2.6

export function burstStickers(stage: HTMLElement) {
  const { offsetWidth: width, offsetHeight: height } = stage
  const { accents, ink, body } = readColors({ stage })
  const tones = [...accents, ink]
  const reach = Math.hypot(width, height) * 0.62

  const stickers = Array.from({ length: Math.round(clamp(width / 7, 70, 170)) }, (_, index) => {
    const angle = between(-Math.PI, Math.PI)
    const power = between(0.25, 1.15)
    return {
      toX: Math.cos(angle) * reach * power,
      toY: Math.sin(angle) * reach * power * 0.8 - height * 0.16,
      size: between(9, 20) * (index % 9 === 0 ? 2.2 : 1),
      fall: between(0.6, 1.3) * GRAVITY,
      turn: between(-6, 6),
      flip: between(2, 7),
      sway: between(8, 34),
      color: tones[index % tones.length]
    }
  })

  const { animations, layer } = paint({ stage, width, height }, DURATION, '', (context, progress) => {
    const age = (progress * DURATION) / 1000
    const flight = 1 - Math.exp(-DRAG * age)
    const sink = age - flight / DRAG
    context.globalAlpha = 1 - phase(progress, 0.8, 1)

    for (const { toX, toY, size, fall, turn, flip, sway, color } of stickers) {
      const y = height * 0.42 + toY * flight + fall * sink
      if (y > height + size) continue
      context.save()
      context.translate(width / 2 + toX * flight + Math.sin(age * flip) * sway * flight, y)
      context.rotate(turn * flight + age * 0.6)
      context.scale(1, 0.2 + 0.8 * Math.abs(Math.cos(age * flip)))
      drawPiece(context, size, color, body)
      context.restore()
    }
  })

  const clear = () => {
    animations.forEach((animation) => animation.cancel())
    layer?.remove()
  }
  animations[0]?.finished.then(clear).catch(() => {})
  return clear
}
