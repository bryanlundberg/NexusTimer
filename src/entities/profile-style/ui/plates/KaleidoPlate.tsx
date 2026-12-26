import { polygon, range, spoke } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import { ACCENT_VARS, darken, lighten } from '../../lib/shades'
import type { PlateArtProps } from './types'

const FOLDS = [10, 12, 14, 16]
const FIRST = 40

const buildRings = (seed: string, reach: number) => {
  const random = seededRandom(`kaleido:${seed}`)
  const folds = FOLDS[Math.floor(random() * FOLDS.length)]
  const growth = 1.25 + random() * 0.09
  const first = Math.floor(random() * 4)
  const stride = random() > 0.5 ? 1 : 3
  const jeweled = Math.floor(random() * 2)
  const step = 360 / folds
  const rings = Math.ceil(Math.log(reach / FIRST) / Math.log(growth))

  const layers = range(rings).map((ring) => {
    const [inner, middle, outer] = [0, 1, 2].map((edge) => FIRST * growth ** (ring + edge))
    const turns = range(folds).map((fold) => (fold + (ring % 2) / 2) * step)
    const half = (side: 1 | -1) =>
      turns
        .map((turn) => polygon([spoke(inner, turn), spoke(middle, turn + (side * step) / 2), spoke(outer, turn)]))
        .join('')
    const gem = turns
      .map((turn) => {
        const at = (amount: number) => inner + (outer - inner) * amount
        return polygon([
          spoke(at(0.3), turn),
          spoke(at(0.52), turn + step * 0.18),
          spoke(at(0.78), turn),
          spoke(at(0.52), turn - step * 0.18)
        ])
      })
      .join('')
    return {
      color: ACCENT_VARS[(first + ring * stride) % 4],
      light: half(-1),
      dark: half(1),
      gem: ring % 2 === jeweled ? gem : null
    }
  })

  return { layers: layers.reverse(), tilt: step / 4 }
}

export function KaleidoPlate({ seed, width }: PlateArtProps) {
  const scale = width > 400 ? 1.7 : 1
  const { layers, tilt } = buildRings(seed, Math.hypot(width / 2, 120) / scale)

  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <g transform={`translate(${width / 2} 120) rotate(${tilt}) scale(${scale})`}>
        {layers.map(({ color, light, dark, gem }, ring) => (
          <g key={ring}>
            <path d={light} fill={lighten(color, 20)} />
            <path d={dark} fill={darken(color, 34)} />
            {gem && <path d={gem} fill="var(--st-ink)" opacity="0.9" />}
          </g>
        ))}
      </g>
    </svg>
  )
}
