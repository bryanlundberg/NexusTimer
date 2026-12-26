import { polygon, range, type Point } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import { darken, lighten } from '../../lib/shades'
import type { PlateArtProps } from './types'

const CELL = 84
const LEAN = 0.137
const TURN = 17
const TILE: readonly Point[] = [
  [0, 0],
  [0.5 - LEAN, -LEAN],
  [0.5 + LEAN, LEAN],
  [0.5, 0.5],
  [LEAN, 0.5 - LEAN]
]

const TONES = [lighten('--st-a', 20), 'var(--st-a)', 'var(--st-c)', darken('--st-c', 32), 'var(--st-b)']

const turned = ([x, y]: Point, turns: number): Point =>
  range(turns).reduce<Point>((point) => [-point[1], point[0]], [x, y])

const inset = (tile: readonly Point[], amount: number): Point[] => {
  const x = tile.reduce((sum, point) => sum + point[0], 0) / tile.length
  const y = tile.reduce((sum, point) => sum + point[1], 0) / tile.length
  return tile.map(([px, py]) => [x + (px - x) * amount, y + (py - y) * amount])
}

const buildTiles = (seed: string, width: number) => {
  const random = seededRandom(`penta:${seed}`)
  const paths = TONES.map(() => '')
  let cores = ''
  const reach = Math.ceil((width / 2 + 90) / CELL)
  const cos = Math.cos((TURN * Math.PI) / 180)
  const sin = Math.sin((TURN * Math.PI) / 180)

  for (const row of range(7)) {
    for (const column of range(reach * 2 + 1)) {
      for (const turn of range(4)) {
        const tile = TILE.map((point): Point => {
          const [x, y] = turned(point, turn)
          return [(column - reach + x) * CELL, (row - 3 + y) * CELL]
        })
        const isLit = random() > 0.93
        const isHidden = tile.every(
          ([x, y]) => Math.abs(x * cos - y * sin) > width / 2 || Math.abs(x * sin + y * cos) > 120
        )
        if (isHidden) continue
        paths[isLit ? 4 : turn] += polygon(tile)
        cores += polygon(inset(tile, 0.4))
      }
    }
  }

  return { paths, cores }
}

export function PentaPlate({ seed, width }: PlateArtProps) {
  const { paths, cores } = buildTiles(seed, width)

  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <g
        transform={`translate(${width / 2} 120) rotate(${TURN})`}
        stroke="var(--card)"
        strokeWidth="2.6"
        strokeLinejoin="round"
      >
        {paths.map((d, tone) => (
          <path key={tone} d={d} fill={TONES[tone]} />
        ))}
        <path d={cores} fill="white" stroke="none" opacity="0.26" />
      </g>
    </svg>
  )
}
