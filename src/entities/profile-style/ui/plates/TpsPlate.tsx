import { range } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import { ACCENT_VARS } from '../../lib/shades'
import type { PlateArtProps } from './types'

const HEIGHT = 9
const SLANT = 0.5

const buildStreaks = (seed: string, width: number) => {
  const overscan = width * 0.12
  const random = seededRandom(`tps:${seed}`)
  return range(Math.ceil(19 + width / 34)).flatMap((lane) => {
    const y = lane * (HEIGHT + 2.6) - width / 9
    const streaks = []
    let x = -overscan - random() * 60
    while (x < width + overscan) {
      const length = 26 + random() ** 2 * 190
      const slant = HEIGHT * SLANT
      streaks.push({
        d: `M${(x + slant).toFixed(1)} ${y.toFixed(1)}h${length.toFixed(1)}l${-slant} ${HEIGHT}h${(-length).toFixed(1)}Z`,
        color: `var(${ACCENT_VARS[Math.floor(random() ** 1.8 * 4)]})`,
        opacity: 0.1 + random() ** 2.4 * 0.9
      })
      x += length + 8 + random() * 46
    }
    return streaks
  })
}

export function TpsPlate({ seed, width }: PlateArtProps) {
  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <g transform={`rotate(-14 ${width / 2} 120)`}>
        {buildStreaks(seed, width).map(({ d, color, opacity }) => (
          <path key={d} d={d} fill={color} opacity={opacity.toFixed(2)} />
        ))}
      </g>
    </svg>
  )
}
