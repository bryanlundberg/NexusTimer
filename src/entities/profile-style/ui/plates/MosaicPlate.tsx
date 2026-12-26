import { notchedSquare, range } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import { ACCENT_VARS } from '../../lib/shades'
import type { PlateArtProps } from './types'

const ROWS = 7
const SIZE = 31
const PITCH = 34.4
const OPACITIES = [0.16, 0.42, 0.95]

const buildStickers = (seed: string, width: number) => {
  const columns = Math.ceil(width / PITCH)
  const random = seededRandom(`mosaic:${seed}`)
  const groups = new Map<string, { color: string; opacity: number; d: string }>()

  for (const index of range(columns * ROWS)) {
    const column = index % columns
    const row = Math.floor(index / columns)
    const color = ACCENT_VARS[Math.floor(random() ** 1.6 * ACCENT_VARS.length)]
    const roll = random()
    const opacity = OPACITIES[roll > 0.72 ? 2 : roll > 0.4 ? 1 : 0]
    const key = `${color}:${opacity}`
    const group = groups.get(key) ?? { color: `var(${color})`, opacity, d: '' }
    group.d += notchedSquare(
      -6 + column * PITCH + Math.floor(column / 3) * 3,
      -4 + row * PITCH + Math.floor(row / 3) * 3,
      SIZE,
      7
    )
    groups.set(key, group)
  }

  return [...groups.values()]
}

export function MosaicPlate({ seed, width }: PlateArtProps) {
  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      {buildStickers(seed, width).map(({ color, opacity, d }) => (
        <path key={`${color}${opacity}`} d={d} fill={color} opacity={opacity} />
      ))}
    </svg>
  )
}
