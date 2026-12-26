import type { Point } from '../geometry'
import { dot, join, many, TAU } from './canvasTools'
import { between, easeIn, easeInOut, easeOut, phase } from './curves'
import { fadeOverText, paint } from './paint'
import { readColors, type Effect } from './scene'
import { dusk, fadeLow } from './sceneLayers'

const DURATION = 1700
const BRANCHES = 6
const SPLITS = 5

const split = (points: Point[], push: number) =>
  points.flatMap((point, index): Point[] => {
    if (!index) return [point]
    const before = points[index - 1]
    const middle: Point = [
      (point[0] + before[0]) / 2 + between(-push, push),
      (point[1] + before[1]) / 2 + between(-push, push) * 0.4
    ]
    return [middle, point]
  })

const jag = (points: Point[], push: number, splits = SPLITS): Point[] =>
  splits ? jag(split(points, push), push * 0.55, splits - 1) : points

const bolt = (from: Point, to: Point) => {
  const main = jag([from, to], 24)
  const branches = many(BRANCHES, (index) => {
    const root = main[Math.floor(between(0.12, 0.85) * main.length)]
    const side = index % 2 ? 1 : -1
    return jag([root, [root[0] + side * between(24, 74), root[1] + between(24, 66)]], 10)
  })
  return [main, ...branches]
}

export const thunder: Effect = (scene) => {
  const { width, artHeight, avatar, frames, center } = scene
  const { accents } = readColors(scene)
  const { x, y, radius, outer } = center
  const ground = artHeight + 10
  const flank = (side: number) =>
    many(1 + Math.floor(width / 230), (index) => x + side * (outer + 14 + index * between(190, 260)))
      .filter((spot) => spot > 8 && spot < width - 8)
      .flatMap((spot) => bolt([spot - side * between(-10, 40), -8], [spot + side * between(0, 26), ground]))

  const strikes = [
    { from: 0.06, to: 0.24, paths: flank(-1) },
    { from: 0.2, to: 0.36, paths: flank(1) },
    {
      from: 0.42,
      to: 0.72,
      paths: [...bolt([x + between(-30, 30), -8], [x, y - radius * 0.9]), ...flank(-1), ...flank(1)]
    }
  ]
  const sparks = many(44, () => ({ angle: between(0, TAU), speed: between(40, 170), size: between(1.2, 3) }))
  const strokes = [
    { tone: accents[0], size: 17, alpha: 0.32 },
    { tone: accents[1], size: 7, alpha: 0.7 },
    { tone: 'white', size: 3, alpha: 1 }
  ]
  const crackles = [
    { tone: accents[1], size: 5, alpha: 0.5 },
    { tone: 'white', size: 1.8, alpha: 1 }
  ]
  const crackleArc = () => {
    const start = between(0, TAU)
    const wide = between(0.4, 1.1)
    return many(9, (index): Point => {
      const far = outer + between(-7, 6)
      const angle = start + (index / 8) * wide
      return [x + far * Math.cos(angle), y + far * Math.sin(angle)]
    })
  }

  const shake = avatar?.animate(
    {
      translate: ['0 0', '0 0', '-3px 2px', '3px -2px', '0 0', '-2px 1px', '4px -1px', '-3px 1px', '0 0'],
      offset: [0, 0.06, 0.09, 0.13, 0.22, 0.26, 0.44, 0.49, 0.57]
    },
    DURATION
  )
  const flash = frames[0]?.animate(
    {
      filter: ['brightness(1)', 'brightness(2.4)', 'brightness(1)', 'brightness(2.8)', 'brightness(1)'],
      offset: [0, 0.08, 0.25, 0.44, 0.8]
    },
    DURATION
  )

  let shownTick = -1
  let arcs: Point[][] = []
  const storm = paint(scene, DURATION, fadeOverText(scene), (context, progress) => {
    const trace = (points: Point[]) => {
      context.beginPath()
      points.forEach((point) => context.lineTo(...point))
      context.stroke()
    }

    context.lineJoin = 'round'
    context.lineCap = 'round'
    dusk(context, scene, accents[2], easeInOut(phase(progress, 0, 0.06)) * (1 - easeInOut(phase(progress, 0.72, 0.98))))

    for (const { from, to, paths } of strikes) {
      if (progress < from || progress > to) continue
      const life = phase(progress, from, to)
      context.globalAlpha = (1 - life) ** 5 * 0.6
      context.fillStyle = accents[1]
      context.fillRect(0, 0, width, artHeight)
      paths.forEach((points, index) => {
        const weight = index % (BRANCHES + 1) ? 0.45 : 1.1
        for (const { tone, size, alpha } of strokes) {
          context.strokeStyle = tone
          context.lineWidth = size * weight
          context.globalAlpha = alpha * (1 - easeIn(life))
          trace(points)
        }
      })
      fadeLow(context, scene)
    }

    const crackle = phase(progress, 0.44, 0.94)
    if (crackle <= 0 || crackle >= 1) return
    const tick = Math.floor(progress * 28)
    if (tick !== shownTick) {
      shownTick = tick
      arcs = many(6, crackleArc)
    }
    for (const { tone, size, alpha } of crackles) {
      context.globalAlpha = (1 - crackle) * alpha
      context.strokeStyle = tone
      context.lineWidth = size
      arcs.forEach(trace)
    }
    sparks.forEach(({ angle, speed, size }, index) => {
      const far = radius + speed * easeOut(crackle)
      context.globalAlpha = 1 - crackle
      context.fillStyle = index % 2 ? 'white' : accents[1]
      dot(context, x + Math.cos(angle) * far, y + Math.sin(angle) * far + 50 * crackle ** 2, size * (1 - crackle * 0.7))
    })
  })

  return join(storm, shake, flash)
}
