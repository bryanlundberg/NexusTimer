import { useId } from 'react'
import { polygon, range, type Point } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import { darken, lighten } from '../../lib/shades'
import type { PlateArtProps } from './types'

const CELL = 50
const MARGIN = 34

const PANES = [
  lighten('--st-a', 34),
  'var(--st-a)',
  darken('--st-a', 34),
  'var(--st-c)',
  darken('--st-c', 30),
  'var(--st-b)',
  lighten('--st-b', 30),
  'var(--st-d)'
]

const nearer = (cell: Point[], site: Point, other: Point): Point[] => {
  const nx = other[0] - site[0]
  const ny = other[1] - site[1]
  const limit = (other[0] ** 2 + other[1] ** 2 - site[0] ** 2 - site[1] ** 2) / 2
  const side = ([x, y]: Point) => x * nx + y * ny - limit
  return cell.flatMap((point, index) => {
    const next = cell[(index + 1) % cell.length]
    const from = side(point)
    const to = side(next)
    const kept: Point[] = from <= 0 ? [point] : []
    if (from < 0 !== to < 0) {
      const amount = from / (from - to)
      kept.push([point[0] + (next[0] - point[0]) * amount, point[1] + (next[1] - point[1]) * amount])
    }
    return kept
  })
}

const buildPanes = (seed: string, width: number) => {
  const random = seededRandom(`glass:${seed}`)
  const columns = Math.ceil((width + MARGIN * 2) / CELL)
  const sites = range(7).flatMap((row) =>
    range(columns).map((column): Point => [
      (column + (row % 2) / 2 + random() * 0.72) * CELL - MARGIN,
      (row + random() * 0.72) * CELL - MARGIN - 14
    ])
  )
  const sway = random() * 6
  const paths = PANES.map(() => '')

  for (const site of sites) {
    const frame: Point[] = [
      [-MARGIN, -MARGIN],
      [width + MARGIN, -MARGIN],
      [width + MARGIN, 240 + MARGIN],
      [-MARGIN, 240 + MARGIN]
    ]
    const cell = sites
      .filter((other) => other !== site && Math.hypot(other[0] - site[0], other[1] - site[1]) < CELL * 3)
      .reduce((kept, other) => nearer(kept, site, other), frame)
    const flow = Math.sin(site[0] / 74 + site[1] / 58 + sway) + Math.cos(site[1] / 47 - site[0] / 120)
    const pane = Math.floor(((flow + 2) / 4) * PANES.length + random() * 1.6 - 0.8)
    if (cell.length) paths[Math.min(PANES.length - 1, Math.max(0, pane))] += polygon(cell)
  }

  return paths
}

export function GlassPlate({ seed, width }: PlateArtProps) {
  const id = useId()

  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <linearGradient id={id} x1="0" y1="0" x2={width * 0.5} y2="240" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="white" stopOpacity="0.34" />
        <stop offset="0.5" stopColor="white" stopOpacity="0" />
        <stop offset="1" stopColor="black" stopOpacity="0.24" />
      </linearGradient>
      <g stroke="var(--st-shade)" strokeWidth="4.5" strokeLinejoin="round">
        {buildPanes(seed, width).map((d, pane) => (
          <path key={pane} d={d} fill={PANES[pane]} />
        ))}
      </g>
      <rect width={width} height="240" fill={`url(#${id})`} />
    </svg>
  )
}
