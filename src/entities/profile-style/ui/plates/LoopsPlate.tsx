import { range } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import type { PlateArtProps } from './types'

const TILE = 72
const HALF = TILE / 2
const BANDS = [
  { offset: -19, width: 9, stroke: 'var(--st-b)' },
  { offset: -4, width: 13, stroke: 'var(--st-a)' },
  { offset: 15, width: 17, stroke: 'var(--st-c)' }
]

const buildBands = (seed: string, width: number) => {
  const random = seededRandom(`loops:${seed}`)
  const paths = BANDS.map(() => '')

  for (const row of range(Math.ceil(240 / TILE) + 1)) {
    for (const column of range(Math.ceil(width / TILE) + 1)) {
      const x = column * TILE - 22
      const y = row * TILE - 20
      const flipped = random() > 0.5
      const inward = (row + column + (flipped ? 0 : 1)) % 2 ? 1 : -1
      BANDS.forEach(({ offset }, band) => {
        const radius = HALF + offset * inward
        paths[band] += flipped
          ? `M${x + radius} ${y}A${radius} ${radius} 0 0 1 ${x} ${y + radius}M${x + TILE - radius} ${y + TILE}A${radius} ${radius} 0 0 1 ${x + TILE} ${y + TILE - radius}`
          : `M${x + TILE - radius} ${y}A${radius} ${radius} 0 0 0 ${x + TILE} ${y + radius}M${x} ${y + TILE - radius}A${radius} ${radius} 0 0 1 ${x + radius} ${y + TILE}`
      })
    }
  }

  return paths
}

export function LoopsPlate({ seed, width }: PlateArtProps) {
  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <g fill="none">
        {buildBands(seed, width).map((d, band) => (
          <path key={band} d={d} stroke={BANDS[band].stroke} strokeWidth={BANDS[band].width} />
        ))}
      </g>
    </svg>
  )
}
