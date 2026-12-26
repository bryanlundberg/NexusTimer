import type { Point } from '../geometry'
import { clear, dark, dot, glow, join, many, mix, pale, TAU, type Context } from './canvasTools'
import { between, clamp, easeInOut, easeOut, phase } from './curves'
import { readColors, type Effect } from './scene'
import { coverMask, dim, paintLayers } from './sceneLayers'

const DURATION = 2700
const CATCH = 0.24
const RELEASE = 0.7
const LEFT = 0.87
const LAPS = 2.5
const TILT = -0.32
const TAIL = 64
const SEAM = 0.006
const START = Math.PI * 1.08

const angleAt = (progress: number) => {
  const life = phase(progress, CATCH, RELEASE)
  return START - (life * 0.72 + life * life * 0.28) * LAPS * TAU
}
const inOrbit = (progress: number) => progress >= CATCH && progress <= RELEASE
const isFront = (progress: number) => !inOrbit(progress) || Math.sin(angleAt(progress)) > 0
const nearness = (progress: number) => (inOrbit(progress) ? 1 + Math.sin(angleAt(progress)) * 0.35 : 1)

export const comet: Effect = (scene) => {
  const { width, artHeight, avatar, center } = scene
  const { x, y, radius, outer } = center
  const { accents } = readColors(scene)
  const [cos, sin] = [Math.cos(TILT), Math.sin(TILT)]
  const wide = outer * 1.6
  const flat = outer * 0.5
  const run = Math.min(width, 620)
  const night = dark(accents[2], 84)

  const ellipse = (angle: number): Point => {
    const along = Math.cos(angle) * wide
    const across = Math.sin(angle) * flat
    return [x + along * cos - across * sin, y - outer * 0.05 + along * sin + across * cos]
  }
  const last = angleAt(RELEASE)
  const beside = (angle: number, far: number): Point => {
    const [ax, ay] = ellipse(angle)
    const [bx, by] = ellipse(angle - 0.01)
    const long = Math.hypot(bx - ax, by - ay) || 1
    return [ax + ((bx - ax) / long) * far, ay + ((by - ay) / long) * far]
  }
  const curve = (part: number, from: Point, by: Point, to: Point): Point => {
    const at = (axis: 0 | 1) => (1 - part) ** 2 * from[axis] + 2 * (1 - part) * part * by[axis] + part ** 2 * to[axis]
    return [at(0), at(1)]
  }
  const entry = [[x - run * 0.72, -artHeight * 0.55], beside(START, -outer * 0.8), ellipse(START)] as const
  const exit = [
    ellipse(last),
    beside(last, outer * 0.75),
    [x + Math.max(run, width - x + 170), -artHeight * 0.75]
  ] as const
  const place = (progress: number): Point => {
    if (inOrbit(progress)) return ellipse(angleAt(progress))
    if (progress < CATCH) return curve((progress / CATCH) * (0.75 + (0.25 * progress) / CATCH), ...entry)
    const life = phase(progress, RELEASE, LEFT)
    return curve(life * 0.6 + life * life * 0.4, ...exit)
  }

  const stars = many(clamp(width / 5, 40, 150), () => ({
    x: between(0, width),
    y: between(0, artHeight),
    size: between(0.5, 1.7),
    off: between(0, TAU)
  }))
  const dust = many(clamp(width / 2.4, 100, 180), () => {
    const born = between(0.03, 0.85)
    const [px, py] = place(born)
    return {
      born,
      x: px,
      y: py,
      vx: between(-26, 26),
      vy: between(-14, 30),
      size: between(0.8, 2.8),
      live: between(0.1, 0.22),
      front: isFront(born),
      tone: Math.floor(between(0, 5))
    }
  })
  const flames = [
    { tone: clear(accents[2], 45), size: 1.75, long: 1 },
    { tone: clear(accents[0], 75), size: 1.15, long: 0.86 },
    { tone: accents[1], size: 0.74, long: 0.66 },
    { tone: pale(accents[1], 82), size: 0.4, long: 0.44 }
  ]

  const flame = (context: Context, progress: number, span: number, size: number, front: boolean) => {
    const top: Point[] = []
    const low: Point[] = []
    const flush = () => {
      if (top.length > 1) {
        context.beginPath()
        ;[...top, ...low.reverse()].forEach((point) => context.lineTo(...point))
        context.fill()
      }
      top.length = low.length = 0
    }
    for (let step = 0; step <= TAIL; step++) {
      const near = step / TAIL
      const past = progress - span * (1 - near)
      if (past <= 0 || past > LEFT) continue
      if (isFront(past) !== front && isFront(past + SEAM) !== front && isFront(past - SEAM) !== front) {
        flush()
        continue
      }
      const [ax, ay] = place(past)
      const [bx, by] = place(past + 0.0015)
      const long = Math.hypot(bx - ax, by - ay) || 1
      const half =
        outer * 0.13 * size * near ** 0.8 * nearness(past) * (1 + 0.16 * Math.sin(near * 26 - progress * 130))
      const [nx, ny] = [(-(by - ay) / long) * half, ((bx - ax) / long) * half]
      top.push([ax + nx, ay + ny])
      low.push([ax - nx, ay - ny])
    }
    flush()
  }

  const draw = (front: boolean) => (context: Context, progress: number) => {
    const fade = 1 - easeInOut(phase(progress, 0.76, 0.97))
    if (!front) {
      const dusk = easeInOut(phase(progress, 0, 0.16)) * fade
      dim(context, scene, night, dusk * 0.86)
      for (const star of stars) {
        context.globalAlpha = dusk * (0.45 + 0.55 * Math.sin(progress * 26 + star.off) ** 2)
        context.fillStyle = 'white'
        dot(context, star.x, star.y, star.size)
      }
      context.globalAlpha = phase(progress, CATCH, 0.4) * (1 - phase(progress, RELEASE, 0.88)) * 0.8
      glow(context, x, y, outer * 2, accents[0])
    }
    for (const mote of dust) {
      const life = phase(progress, mote.born, mote.born + mote.live)
      if (life <= 0 || life >= 1 || mote.front !== front) continue
      context.globalAlpha = (1 - life) ** 1.2 * (1 - phase(progress, 0.9, 0.99))
      context.fillStyle = mote.tone < 4 ? accents[mote.tone] : 'white'
      dot(context, mote.x + mote.vx * easeOut(life), mote.y + mote.vy * life, mote.size * (1 - life * 0.6))
    }
    const span = inOrbit(progress) ? mix(0.13, 0.15, phase(progress, CATCH, RELEASE)) : 0.13
    context.globalAlpha = 1
    for (const { tone, size, long } of flames) {
      context.fillStyle = tone
      flame(context, progress, span * long, size, front)
    }
    if (progress < LEFT && (isFront(progress) === front || isFront(progress - SEAM) === front)) {
      const [hx, hy] = place(progress)
      const size = outer * 0.15 * nearness(progress)
      context.globalAlpha = 0.85
      glow(context, hx, hy, size * 4, accents[0])
      context.globalAlpha = 1
      glow(context, hx, hy, size * 2.1, pale(accents[1], 70))
      context.fillStyle = 'white'
      dot(context, hx, hy, size)
    }
    const kick = phase(progress, RELEASE, RELEASE + 0.2)
    if (front && kick > 0 && kick < 1) {
      const [ex, ey] = ellipse(last)
      context.globalAlpha = (1 - kick) ** 2
      glow(context, ex, ey, outer * (0.6 + kick), 'white')
      context.strokeStyle = pale(accents[0], 40)
      for (const lag of [0, 0.2]) {
        const life = easeOut(phase(kick, lag, 1))
        context.lineWidth = 5 * (1 - life) + 0.4
        context.beginPath()
        context.ellipse(x, y, wide * (1 + life * 0.9), flat * (1 + life * 0.9), TILT, 0, TAU)
        context.stroke()
      }
    }
  }

  const steps = many(25, (index) => {
    const progress = CATCH + (index / 24) * (RELEASE - CATCH)
    const pull = Math.sin((index / 24) * Math.PI) * radius * 0.13
    return {
      offset: progress,
      translate: `${(Math.cos(angleAt(progress)) * pull).toFixed(1)}px ${(Math.sin(angleAt(progress)) * pull * 0.5).toFixed(1)}px`
    }
  })
  const sway = avatar?.animate(
    [
      { offset: 0, translate: '0 0' },
      ...steps,
      { offset: 0.75, translate: `${radius * 0.16}px ${-radius * 0.1}px`, easing: 'ease-out' },
      { offset: 0.85, translate: `${-radius * 0.05}px 0px`, easing: 'ease-in-out' },
      { offset: 0.94, translate: '0 0' },
      { offset: 1, translate: '0 0' }
    ],
    DURATION
  )
  return join(paintLayers(scene, DURATION, { back: draw(false), front: draw(true), mask: coverMask(scene) }), sway)
}
