import type { Point } from '../geometry'
import { circle, dot, join, many, TAU } from './canvasTools'
import { between, clamp, easeIn, easeOut, phase } from './curves'
import { fadeOverText, paint } from './paint'
import { readColors, type Effect } from './scene'

const DURATION = 1900
const TAIL = 5

export const vortex: Effect = (scene) => {
  const { width, plate, avatar, center } = scene
  const { x, y, radius, outer } = center
  const { accents, ink } = readColors(scene)
  const reach = Math.min(width * 0.62, 620)
  const core = radius * 0.8
  const bits = many(clamp(width / 3, 180, 320), (index) => ({
    angle: between(0, TAU),
    from: between(0.22, 1) * reach + outer,
    at: between(0, 0.3),
    size: between(1.2, 3.4),
    tone: index % 6 ? accents[index % 4] : ink
  }))
  const debris = many(46, (index) => ({
    angle: between(0, TAU),
    speed: between(0.4, 1) * reach,
    size: between(1.6, 4),
    tone: accents[index % 4]
  }))

  const pull = avatar?.animate(
    {
      scale: [1, 0.8, 0.76, 1.16, 0.97, 1],
      rotate: ['0deg', '-10deg', '-14deg', '5deg', '0deg', '0deg'],
      offset: [0, 0.5, 0.58, 0.68, 0.82, 1]
    },
    { duration: DURATION, easing: 'ease-in-out' }
  )
  const tilt = Math.min(9, (7 * plate.offsetHeight) / Math.max(x, width - x))
  const swirl = plate.animate(
    {
      transform: ['none', `scale(1.28) rotate(${tilt}deg)`, `scale(1.32) rotate(${tilt * 1.1}deg)`, 'none'],
      transformOrigin: many(4, () => `${x}px 50%`),
      offset: [0, 0.54, 0.58, 0.82]
    },
    { duration: DURATION, easing: 'ease-in-out' }
  )

  const whirl = paint(scene, DURATION, fadeOverText(scene), (context, progress) => {
    context.lineCap = 'round'
    for (const { angle, from, at, size, tone } of bits) {
      const life = phase(progress, at, 0.58)
      if (life <= 0 || life >= 1) continue
      const place = (time: number): Point => {
        const far = core + (from - core) * (1 - time ** 2.1)
        const turned = angle + 5.2 * time ** 2
        return [x + Math.cos(turned) * far, y + Math.sin(turned) * far * 0.9]
      }
      context.strokeStyle = tone
      context.lineWidth = size
      context.globalAlpha = phase(life, 0, 0.2)
      context.beginPath()
      for (let step = TAIL; step >= 0; step--) context.lineTo(...place(Math.max(0, life - step * 0.018)))
      context.stroke()
    }

    const blast = phase(progress, 0.6, 1)
    if (blast <= 0 || blast >= 1) return
    for (const lag of [0, 0.12]) {
      const life = phase(blast, lag, 0.8)
      context.globalAlpha = (1 - life) ** 1.4
      context.strokeStyle = lag ? accents[0] : ink
      context.lineWidth = 11 * (1 - life) + 1
      circle(context, x, y, outer * 0.8 + easeOut(life) * reach * 0.85)
      context.stroke()
    }
    for (const { angle, speed, size, tone } of debris) {
      const far = outer + easeOut(blast) * speed
      context.globalAlpha = 1 - easeIn(blast)
      context.fillStyle = tone
      dot(context, x + Math.cos(angle) * far, y + Math.sin(angle) * far + 26 * blast * blast, size * (1 - blast * 0.6))
    }
  })

  return join(whirl, pull, swirl)
}
