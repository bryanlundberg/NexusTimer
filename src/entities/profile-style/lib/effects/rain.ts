import { circle, dot, join, many, TAU } from './canvasTools'
import { between, clamp, easeInOut, easeOut, phase } from './curves'
import { fadeOverText, paint } from './paint'
import { readColors, type Effect } from './scene'
import { dusk } from './sceneLayers'

const DURATION = 2200
const SLANT = 0.16
const HOPS = [-1, -0.3, 0.5, 1]

export const rain: Effect = (scene) => {
  const { width, artHeight, avatar, center } = scene
  const { accents } = readColors(scene)
  const streaks = many(clamp(width / 1.7, 210, 440), (index) => {
    const near = index % 3 === 0
    return {
      x: between(-10, width + 50),
      at: between(-0.08, 0.68),
      run: near ? 0.13 : 0.19,
      long: near ? between(26, 42) : between(12, 22),
      near
    }
  })
  const pools = many(clamp(width / 9, 26, 90), () => {
    const depth = between(0, 1)
    return {
      x: between(0, width),
      y: artHeight * (0.42 + depth * 0.55),
      at: between(0.08, 0.7),
      size: 9 + depth * 24
    }
  })

  const dip = avatar?.animate(
    { scale: [1, 1, 0.93, 1.04, 1], offset: [0, 0.42, 0.52, 0.66, 1] },
    { duration: DURATION, easing: 'ease-out' }
  )
  const shower = paint(scene, DURATION, fadeOverText(scene), (context, progress) => {
    context.lineCap = 'round'
    dusk(
      context,
      scene,
      accents[0],
      0.8 * easeInOut(phase(progress, 0, 0.12)) * (1 - easeInOut(phase(progress, 0.76, 1)))
    )

    for (const { x, at, run, long, near } of streaks) {
      const life = phase(progress, at, at + run)
      if (life <= 0 || life >= 1) continue
      const y = -long + life * (artHeight + long)
      const headX = x - y * SLANT
      const tailX = headX + long * SLANT
      const tail = context.createLinearGradient(tailX, y - long, headX, y)
      tail.addColorStop(0, 'transparent')
      tail.addColorStop(1, near ? 'white' : accents[1])
      context.globalAlpha = near ? 0.95 : 0.75
      context.strokeStyle = tail
      context.lineWidth = near ? 2 : 1.2
      context.beginPath()
      context.moveTo(tailX, y - long)
      context.lineTo(headX, y)
      context.stroke()
    }

    for (const { x, y, at, size } of pools) {
      const life = phase(progress, at, at + 0.2)
      if (life <= 0 || life >= 1) continue
      for (const lag of [0, 0.3]) {
        const spread = phase(life, lag, 1)
        if (!spread) continue
        context.globalAlpha = 1 - spread
        context.strokeStyle = lag ? accents[1] : 'white'
        context.lineWidth = 2.2 * (1 - spread) + 0.4
        context.beginPath()
        context.ellipse(x, y, size * easeOut(spread), size * easeOut(spread) * 0.34, 0, 0, TAU)
        context.stroke()
      }
      const hop = phase(life, 0, 0.6)
      if (hop >= 1) continue
      context.fillStyle = 'white'
      context.globalAlpha = 1 - hop
      HOPS.forEach((side, index) => {
        const high = size * (index % 2 ? 0.75 : 0.5)
        dot(context, x + side * size * 0.5 * hop, y - Math.sin(hop * Math.PI) * high, 1.4)
      })
    }

    for (let ring = 0; ring < 4; ring++) {
      const life = phase(progress, 0.46 + ring * 0.07, 0.84 + ring * 0.045)
      if (life <= 0 || life >= 1) continue
      context.globalAlpha = (1 - life) ** 1.3
      context.strokeStyle = ring % 2 ? accents[1] : 'white'
      context.lineWidth = 6 * (1 - life) + 1
      circle(context, center.x, center.y, center.outer * 0.9 + easeOut(life) * Math.min(width * 0.5, 260))
      context.stroke()
    }
  })

  return join(shower, dip)
}
