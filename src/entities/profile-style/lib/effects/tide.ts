import { circle, dot, join, many } from './canvasTools'
import { between, clamp, easeIn, easeInOut, phase } from './curves'
import { fadeOverText, paint } from './paint'
import { readColors, type Effect } from './scene'
import { fadeLow } from './sceneLayers'

const DURATION = 2400
const STEP = 4

export const tide: Effect = (scene) => {
  const { width, artHeight, avatar } = scene
  const { accents } = readColors(scene)
  const bubbles = many(clamp(width / 11, 20, 70), () => ({
    x: between(0, width),
    at: between(0.12, 0.5),
    size: between(1.5, 5),
    rise: between(0.5, 1)
  }))
  const foam = many(clamp(width / 5, 40, 200), (index) => ({
    x: between(0, width),
    swell: index % 3,
    size: between(1, 3.4),
    lift: between(-7, 9)
  }))
  const swells = [
    { tone: accents[2], lag: 0, tall: 1 },
    { tone: accents[0], lag: 0.05, tall: 0.84 },
    { tone: accents[1], lag: 0.1, tall: 0.58 }
  ]

  const bob = avatar?.animate(
    {
      translate: ['0 0', '0 0', '0 -7px', '0 3px', '0 -3px', '0 0'],
      rotate: ['0deg', '0deg', '-5deg', '4deg', '-2deg', '0deg'],
      offset: [0, 0.18, 0.4, 0.62, 0.8, 1]
    },
    { duration: DURATION, easing: 'ease-in-out' }
  )
  const sea = paint(scene, DURATION, fadeOverText(scene), (context, progress) => {
    swells.forEach(({ tone, lag, tall }, order) => {
      const swell =
        easeInOut(phase(progress, lag, 0.42 + lag)) * (1 - easeInOut(phase(progress, 0.52 - lag * 0.5, 0.96 - lag)))
      if (swell <= 0) return

      const top = (x: number) => {
        const roll = Math.sin(x / 38 + progress * 13 * (order % 2 ? -1 : 1) + order)
        const crest = (Math.abs(roll) ** 1.6 * 20 - 8) * swell
        const ripple = Math.sin(x / 15 - progress * 17 + order * 2) * 2.5 * swell
        return artHeight + 14 - swell * artHeight * tall * 0.95 - crest + ripple
      }
      const traceRim = () => {
        for (let x = 0; x <= width + 6; x += STEP) context.lineTo(x, top(x))
      }

      const depth = context.createLinearGradient(0, artHeight * (1 - tall * swell), 0, artHeight)
      depth.addColorStop(0, 'transparent')
      depth.addColorStop(1, '#0007')
      context.beginPath()
      context.moveTo(0, artHeight + 40)
      traceRim()
      context.lineTo(width, artHeight + 40)
      context.globalAlpha = 0.92
      context.fillStyle = tone
      context.fill()
      context.fillStyle = depth
      context.fill()

      context.strokeStyle = 'white'
      context.lineJoin = 'round'
      context.globalAlpha = 0.3
      context.lineWidth = 9
      context.save()
      context.translate(0, 5)
      context.beginPath()
      traceRim()
      context.stroke()
      context.restore()
      context.globalAlpha = 0.95
      context.lineWidth = 3
      context.beginPath()
      traceRim()
      context.stroke()

      context.fillStyle = 'white'
      context.globalAlpha = 0.85 * swell
      for (const { x, swell: home, size, lift } of foam)
        if (home === order) dot(context, x, top(x) + lift * swell, size)
    })

    context.strokeStyle = 'white'
    context.lineWidth = 1.3
    for (const { x, at, size, rise } of bubbles) {
      const life = phase(progress, at, at + 0.34)
      if (life <= 0 || life >= 1) continue
      context.globalAlpha = 0.9 * (1 - easeIn(life))
      circle(context, x + Math.sin(life * 9 + x) * 5, artHeight - life * rise * artHeight * 0.6, size * (0.5 + life))
      context.stroke()
    }
    fadeLow(context, scene)
  })

  return join(sea, bob)
}
