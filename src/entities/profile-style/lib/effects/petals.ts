import { many, TAU } from './canvasTools'
import { between, clamp, phase } from './curves'
import { fadeOverText, paint } from './paint'
import { readColors, type Effect } from './scene'

const DURATION = 2600
const TONES = [0, 0, 2, 0, 1]

export const petals: Effect = (scene) => {
  const { width, artHeight } = scene
  const { accents } = readColors(scene)
  const falling = many(clamp(width / 5.5, 46, 150), (index) => ({
    y: between(-0.25, 0.95) * artHeight,
    at: between(0, 0.42),
    run: between(0.42, 0.58),
    size: between(6, 12.5),
    sway: between(8, 26),
    turn: between(2, 7),
    off: between(0, TAU),
    fall: between(10, 60),
    tone: accents[TONES[index % 5]],
    far: index % 3 === 0
  }))

  return paint(scene, DURATION, fadeOverText(scene), (context, progress) => {
    for (const { y, at, run, size, sway, turn, off, fall, tone, far } of falling) {
      const life = phase(progress, at, at + run)
      if (life <= 0 || life >= 1) continue
      const gust = life + Math.sin(life * TAU) * 0.06
      const flip = Math.cos(life * turn * 2.3 + off)
      const scale = size * (far ? 0.65 : 1)

      context.save()
      context.globalAlpha = (far ? 0.6 : 1) * phase(life, 0, 0.1) * (1 - phase(life, 0.88, 1))
      context.translate(-30 + gust * (width + 60), y + fall * life + Math.sin(life * 7 + off) * sway)
      context.rotate(off + life * turn)
      context.scale(scale, scale * (0.25 + 0.75 * Math.abs(flip)))

      context.fillStyle = tone
      context.beginPath()
      context.moveTo(0, 1)
      context.bezierCurveTo(-1, 0.5, -0.95, -0.75, -0.24, -1)
      context.lineTo(0, -0.74)
      context.lineTo(0.24, -1)
      context.bezierCurveTo(0.95, -0.75, 1, 0.5, 0, 1)
      context.fill()

      context.globalAlpha *= 0.4
      context.fillStyle = flip > 0 ? 'white' : 'black'
      context.beginPath()
      context.moveTo(0, 1)
      context.bezierCurveTo(-1, 0.5, -0.95, -0.75, -0.24, -1)
      context.quadraticCurveTo(-0.1, 0, 0, 1)
      context.fill()
      context.restore()
    }
  })
}
