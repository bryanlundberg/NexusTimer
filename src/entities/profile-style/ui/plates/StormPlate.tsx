import { useId } from 'react'
import { range, type Point } from '../../lib/geometry'
import { compactLine, simplifyLine, toTenth } from '../../lib/platePaths'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

interface Bolt {
  d: string
  weight: number
}

const crackle = (random: () => number, from: Point, to: Point) => {
  let points = [from, to]
  let push = Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.2
  range(5).forEach(() => {
    const joints = points
    points = joints.flatMap((point, index): Point[] => {
      if (!index) return [point]
      const previous = joints[index - 1]
      const [dx, dy] = [point[0] - previous[0], point[1] - previous[1]]
      const length = Math.hypot(dx, dy) || 1
      const offset = (random() - 0.5) * push
      const middle: Point = [
        (point[0] + previous[0]) / 2 - (dy / length) * offset,
        (point[1] + previous[1]) / 2 + (dx / length) * offset
      ]
      return [middle, point]
    })
    push *= 0.56
  })
  return points
}

const strike = (random: () => number, from: Point, to: Point, weight: number): Bolt[] => {
  const points = crackle(random, from, to)
  const bolt = { d: compactLine(simplifyLine(points, weight > 1 ? 0.35 : 0.7)), weight }
  if (weight <= 0.7) return [bolt]
  const branches = range(weight > 2 ? 5 : 2).flatMap(() => {
    const root = points[Math.floor((0.12 + random() * 0.66) * points.length)]
    const side = random() > 0.5 ? 1 : -1
    const tip: Point = [root[0] + side * (26 + random() * 52), root[1] + 24 + random() * 48]
    return strike(random, root, tip, weight * 0.44)
  })
  return [bolt, ...branches]
}

const buildStorm = (seed: string, width: number) => {
  const random = seededRandom(`storm:${seed}`)
  const bolts = range(Math.max(2, Math.round(width / 210))).flatMap((index, _, all) => {
    const x = ((index + 0.22 + random() * 0.5) / all.length) * width
    return strike(random, [x, -10], [x + (random() - 0.5) * 120, 250], index % 2 ? 2.8 : 3.8)
  })
  return { bolts, noise: Math.floor(random() * 90) }
}

export function StormPlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const { bolts, noise } = buildStorm(seed, width)

  return (
    <PlateCanvas width={width}>
      <defs>
        <filter id={`${id}glow`} x="-10%" width="120%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
        <filter id={`${id}clouds`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".008 .02" numOctaves="4" seed={noise} />
          <feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 3.4 0 0 0 -1.5" result="noise" />
          <feComposite in="SourceGraphic" in2="noise" operator="in" />
        </filter>
        <linearGradient id={`${id}sky`} x2="0" y2="1">
          <stop stopColor={deepen('--st-c', 60)} />
          <stop offset="1" stopColor={deepen('--st-a', 80)} />
        </linearGradient>
      </defs>
      <rect width={width} height="240" fill={`url(#${id}sky)`} />
      <rect width={width} height="240" fill="var(--st-c)" opacity=".75" filter={`url(#${id}clouds)`} />
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <g stroke="var(--st-a)" filter={`url(#${id}glow)`}>
          {bolts
            .filter(({ weight }) => weight > 0.9)
            .map(({ d, weight }, index) => (
              <path key={index} d={d} strokeWidth={toTenth(weight * 3.4)} />
            ))}
        </g>
        <g stroke={lighten('--st-b', 72)}>
          {bolts.map(({ d, weight }, index) => (
            <path key={index} d={d} strokeWidth={toTenth(weight)} />
          ))}
        </g>
      </g>
    </PlateCanvas>
  )
}
