import { between, clamp, easeIn, easeOut, phase } from './curves'
import { drawPiece, fadeOverText, paint } from './paint'
import { readColors, type Effect } from './scene'

const DURATION = 1800
const PIECES = 11
const ARC = 4.4
const ARC_START = -(Math.PI + ARC) / 2
const NAME_BESIDE_TILT = -0.45
const GHOSTS = 4
const CLOSED = 0.56

export const snap: Effect = (scene) => {
  const { width, artHeight, avatar, center } = scene
  const { x, y, radius, outer } = center
  const { accents, body } = readColors(scene)
  const size = clamp(radius * 0.34, 9, 24)
  const ring = outer + size * 0.7
  const reach = clamp(Math.max(width * 0.6, artHeight), ring * 1.7, 620)
  const nameBeside = x < width * 0.35
  const arcStart = ARC_START + (nameBeside ? NAME_BESIDE_TILT : 0)
  const drift = nameBeside ? -0.35 : 0.35

  const pieces = Array.from({ length: PIECES }, (_, index) => ({
    slot: arcStart + (index / (PIECES - 1)) * ARC,
    swing: between(-0.75, 0.75),
    distance: reach * between(0.75, 1.15),
    start: between(0, 0.1),
    landing: 0.28 + (((index * 4) % PIECES) / PIECES) * 0.24,
    color: accents[index % accents.length]
  }))

  const pulse = avatar?.animate(
    { scale: [1, 1, 1.07, 1, 1], offset: [0, CLOSED - 0.02, CLOSED + 0.05, CLOSED + 0.16, 1] },
    DURATION
  )
  const magnets = paint(scene, DURATION, fadeOverText(scene, ring + size), (context, progress) => {
    const close = phase(progress, CLOSED, CLOSED + 0.26)
    const loose = easeIn(phase(progress, 0.76, 1))

    if (close > 0 && close < 1) {
      context.globalAlpha = (1 - close) * 0.9
      context.strokeStyle = accents[0]
      context.lineWidth = 7 * (1 - close) + 1
      context.lineCap = 'round'
      context.beginPath()
      context.arc(x, y, ring + easeOut(close) * radius * 1.2, arcStart, arcStart + ARC)
      context.stroke()
    }

    for (const { slot, swing, distance, start, landing, color } of pieces) {
      const settle = phase(progress, landing, landing + 0.09)
      const jolt =
        Math.sin(settle * Math.PI) * size * 0.32 + Math.sin(phase(progress, CLOSED, CLOSED + 0.1) * Math.PI) * 4

      for (let ghost = progress < landing ? GHOSTS : 0; ghost >= 0; ghost--) {
        const travel = easeIn(phase(progress - ghost * 0.012, start, landing))
        if (!travel) continue
        const angle = slot + swing * (1 - travel) + loose * drift
        const from = ring + (distance - ring) * (1 - travel) - jolt + loose * size * 2.6
        const scale = 1 + Math.sin(settle * Math.PI) * 0.35 - loose * 0.5

        context.save()
        context.globalAlpha = (ghost ? 0.3 / ghost : 1) * (1 - loose)
        context.translate(x + Math.cos(angle) * from, y + Math.sin(angle) * from)
        context.rotate(angle + Math.PI / 2 + (1 - travel) * swing * 5)
        context.scale(scale, scale)
        drawPiece(context, size, settle > 0 && settle < 0.5 ? 'white' : color, body)
        context.restore()
      }
    }
  })

  return { ...magnets, animations: pulse ? [...magnets.animations, pulse] : magnets.animations }
}
