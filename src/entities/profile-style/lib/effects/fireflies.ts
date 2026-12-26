import type { Point } from '../geometry'
import { dot, many, mix, TAU } from './canvasTools'
import { between, clamp, easeIn, easeInOut, phase } from './curves'
import { fadeOverText, paint } from './paint'
import { readColors, type Effect } from './scene'
import { dusk } from './sceneLayers'

const DURATION = 2600
const TRAIL = 0.022

export const fireflies: Effect = (scene) => {
  const { width, artHeight, center } = scene
  const { accents } = readColors(scene)
  const motes = many(clamp(width / 7, 44, 90), (index) => ({
    x: between(0, width),
    y: between(0.05, 1.05) * artHeight,
    angle: (index / 48) * TAU,
    orbit: center.outer + between(2, 13),
    size: between(1.3, 3),
    off: between(0, TAU),
    tone: accents[index % 4],
    away: between(60, width * 0.5),
    lag: between(0, 0.1)
  }))

  const place = ({ x, y, angle, orbit, off, away, lag }: (typeof motes)[number], progress: number): Point => {
    const come = easeInOut(phase(progress, 0.08 + lag, 0.46 + lag))
    const leave = easeIn(phase(progress, 0.66 + lag, 1))
    const spin = angle + progress * 7
    const far = orbit + leave * away
    const wanderX = x + Math.sin(progress * 11 + off) * 13
    const wanderY = y - progress * 26 + Math.cos(progress * 9 + off) * 9
    return [mix(wanderX, center.x + Math.cos(spin) * far, come), mix(wanderY, center.y + Math.sin(spin) * far, come)]
  }

  return paint(scene, DURATION, fadeOverText(scene), (context, progress) => {
    context.lineCap = 'round'
    dusk(
      context,
      scene,
      accents[2],
      0.9 * easeInOut(phase(progress, 0, 0.12)) * (1 - easeInOut(phase(progress, 0.76, 1)))
    )

    for (const mote of motes) {
      const { size, off, tone, lag } = mote
      const alpha = phase(progress, lag, lag + 0.12) * (1 - phase(progress, 0.82, 1))
      if (!alpha) continue
      const spot = place(mote, progress)
      const pulse = 0.65 + 0.35 * Math.sin(progress * 30 + off)

      context.strokeStyle = tone
      context.globalAlpha = alpha * 0.55
      context.lineWidth = size
      context.beginPath()
      context.moveTo(...place(mote, Math.max(0, progress - TRAIL)))
      context.lineTo(...spot)
      context.stroke()

      context.fillStyle = tone
      context.globalAlpha = alpha * 0.2 * pulse
      dot(context, ...spot, size * 4.4)
      context.globalAlpha = alpha * 0.4 * pulse
      dot(context, ...spot, size * 2.3)
      context.fillStyle = 'white'
      context.globalAlpha = alpha * pulse
      dot(context, ...spot, size)
    }
  })
}
