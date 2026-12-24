import { notchedSquare, range } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import { ACCENT_VARS } from '../../lib/shades'
import type { PlateArtProps } from './types'

const buildStickers = (seed: string, width: number) => {
  const count = Math.round(width * 0.085)
  const random = seededRandom(`stickers:${seed}`)
  return range(count)
    .map((index) => {
      const depth = index / count
      const size = 11 + depth ** 1.7 * 44
      return {
        size,
        depth,
        x: (((index * 0.618) % 1) * 0.75 + random() * 0.25) * (width + 20) - 10,
        y: random() * 260 - 10,
        turn: Math.round(random() * 90 - 45),
        color: ACCENT_VARS[index % ACCENT_VARS.length]
      }
    })
    .map(({ size, depth, x, y, turn, color }) => ({
      d: notchedSquare(-size / 2, -size / 2, size),
      shine: `M${-size / 2} ${-size / 2}h${size}L${-size / 2} ${size / 2}Z`,
      transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn})`,
      color: `var(${color})`,
      opacity: 0.22 + depth * 0.78
    }))
}

export function StickersPlate({ seed, width }: PlateArtProps) {
  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      {buildStickers(seed, width).map(({ d, shine, transform, color, opacity }) => (
        <g key={transform} transform={transform} opacity={opacity.toFixed(2)}>
          <path d={d} fill={color} />
          <path d={shine} fill="white" opacity="0.16" />
        </g>
      ))}
    </svg>
  )
}
