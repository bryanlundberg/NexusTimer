import { polygon, range, spoke, type Point } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import type { AccentVar } from '../../lib/shades'
import type { PlateArtProps } from './types'

const TOOTH = 24
const DEPTH = 9

interface Gear {
  x: number
  y: number
  radius: number
  phase: number
  color: AccentVar
}

const CHAIN: readonly (readonly [radius: number, heading: number, color: AccentVar])[] = [
  [92, 0, '--st-a'],
  [57, -35, '--st-c'],
  [73, 40, '--st-b'],
  [46, -44, '--st-d'],
  [84, 38, '--st-a'],
  [54, -46, '--st-c'],
  [69, 34, '--st-b'],
  [88, -30, '--st-a'],
  [50, 46, '--st-d'],
  [78, -28, '--st-b']
]

const teethOf = (radius: number) => Math.round((2 * Math.PI * radius) / TOOTH)

const buildGears = (seed: string, width: number): Gear[] => {
  const gears: Gear[] = [
    { x: 26, y: 150, radius: CHAIN[0][0], phase: seededRandom(`gears:${seed}`)() * 15, color: CHAIN[0][2] }
  ]

  for (const [radius, heading, color] of CHAIN.slice(1)) {
    const last = gears[gears.length - 1]
    if (last.x - last.radius > width) break
    const angle = (heading * Math.PI) / 180
    const reach = last.radius + radius
    const pitch = 360 / teethOf(last.radius)
    const offset = ((((heading - last.phase) % pitch) + pitch) % pitch) / pitch
    gears.push({
      x: last.x + reach * Math.cos(angle),
      y: last.y + reach * Math.sin(angle),
      radius,
      phase: heading + 180 + (offset - 0.5) * (360 / teethOf(radius)),
      color
    })
  }

  return gears
}

const outline = (radius: number) => {
  const count = teethOf(radius)
  const step = 360 / count
  const at = (distance: number, turn: number) => spoke(distance, turn + 90)
  return polygon(
    range(count).flatMap((tooth): Point[] => {
      const middle = tooth * step
      return [
        at(radius - DEPTH / 2, middle - step * 0.3),
        at(radius + DEPTH / 2, middle - step * 0.16),
        at(radius + DEPTH / 2, middle + step * 0.16),
        at(radius - DEPTH / 2, middle + step * 0.3)
      ]
    })
  )
}

export function GearsPlate({ seed, width }: PlateArtProps) {
  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      {buildGears(seed, width).map(({ x, y, radius, phase, color }, index) => {
        const holes = Math.max(4, Math.round(radius / 13))
        return (
          <g key={index} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${phase.toFixed(2)})`}>
            <path d={outline(radius)} fill={`var(${color})`} />
            <circle r={radius * 0.72} fill="var(--st-body)" />
            <circle r={radius * 0.62} fill={`var(${color})`} opacity={0.42} />
            {range(holes).map((hole) => {
              const [cx, cy] = spoke(radius * 0.42, (hole * 360) / holes)
              return <circle key={hole} cx={cx} cy={cy} r={radius * 0.12} fill="var(--st-body)" />
            })}
            <circle r={radius * 0.17} fill="var(--st-ink)" opacity={0.85} />
            <circle r={radius * 0.07} fill="var(--st-body)" />
          </g>
        )
      })}
    </svg>
  )
}
