import type { Point } from '../geometry'
import { dot, many, TAU } from './canvasTools'
import { between, clamp, easeIn, easeInOut, easeOut, phase } from './curves'
import { fadeOverText, paint } from './paint'
import { readColors, type Effect } from './scene'
import { dusk } from './sceneLayers'

const DURATION = 2300
const RAYS = 36
const EDGE = 24
const GOLDEN = 0.618

export const fireworks: Effect = (scene) => {
  const { width, artHeight, center } = scene
  const { accents } = readColors(scene)
  const count = Math.round(clamp(width / 75, 6, 14))
  const shells = many(count, (index) => {
    const spot = EDGE + ((index * GOLDEN + 0.08) % 1) * (width - EDGE * 2)
    const near = center.outer + between(4, 26)
    const side = spot < center.x ? -1 : 1
    return {
      x: clamp(Math.abs(spot - center.x) < near ? center.x + side * near : spot, EDGE, width - EDGE),
      y: between(0.16, 0.52) * artHeight,
      at: 0.13 + index * (0.42 / count),
      size: between(54, 86),
      tone: accents[index % 4],
      second: accents[(index + 1) % 4],
      rays: many(RAYS, (ray) => ({
        angle: (ray / RAYS) * TAU + between(-0.05, 0.05),
        speed: ray % 3 ? between(0.86, 1) : between(0.4, 0.55)
      }))
    }
  })

  return paint(scene, DURATION, fadeOverText(scene), (context, progress) => {
    context.lineCap = 'round'
    dusk(context, scene, accents[2], easeInOut(phase(progress, 0, 0.1)) * (1 - easeInOut(phase(progress, 0.78, 1))))

    for (const { x, y, at, size, tone, second, rays } of shells) {
      const rise = phase(progress, at - 0.13, at)
      if (rise > 0 && rise < 1) {
        const head = artHeight - easeOut(rise) * (artHeight - y)
        context.globalAlpha = 0.9
        context.strokeStyle = accents[1]
        context.lineWidth = 2
        context.beginPath()
        context.moveTo(x, Math.min(artHeight, head + 24 * (1 - rise) + 4))
        context.lineTo(x, head)
        context.stroke()
      }

      const life = phase(progress, at, at + 0.4)
      if (life <= 0 || life >= 1) continue
      const burst = phase(life, 0, 0.4)
      if (burst < 1) {
        const light = context.createRadialGradient(x, y, 0, x, y, size)
        light.addColorStop(0, 'white')
        light.addColorStop(0.25, tone)
        light.addColorStop(1, 'transparent')
        context.globalAlpha = (1 - burst) ** 1.5 * 0.85
        context.fillStyle = light
        dot(context, x, y, size)
      }

      const place = (angle: number, speed: number, time: number): Point => {
        const far = size * speed * easeOut(time)
        return [x + Math.cos(angle) * far, y + Math.sin(angle) * far + 26 * time * time]
      }
      const alpha = 1 - easeIn(life)
      rays.forEach(({ angle, speed }, index) => {
        const head = place(angle, speed, life)
        context.beginPath()
        context.moveTo(...place(angle, speed, Math.max(0, life - 0.2)))
        context.lineTo(...head)
        context.globalAlpha = alpha
        context.strokeStyle = index % 3 ? tone : second
        context.lineWidth = 3 * (1 - life) + 0.6
        context.stroke()
        context.globalAlpha = alpha * 0.55
        context.strokeStyle = 'white'
        context.lineWidth *= 0.4
        context.stroke()
        if (life <= 0.3 || Math.random() <= 0.55) return
        context.globalAlpha = alpha
        context.fillStyle = 'white'
        dot(context, ...head, 1.7)
      })
    }
  })
}
