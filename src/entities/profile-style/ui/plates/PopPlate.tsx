import { polygon, range, spoke, type Point } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import { ACCENT_VARS, lighten } from '../../lib/shades'
import type { PlateArtProps } from './types'

const HALF = Math.cos(Math.PI / 6)
const TOP: readonly Point[] = [
  [0, -1],
  [HALF, -0.5],
  [0, 0],
  [-HALF, -0.5]
]
const LEFT: readonly Point[] = [
  [-HALF, -0.5],
  [0, 0],
  [0, 1],
  [-HALF, 0.5]
]
const RIGHT: readonly Point[] = [
  [0, 0],
  [HALF, -0.5],
  [HALF, 0.5],
  [0, 1]
]
const BODY: readonly Point[] = [
  [0, -1],
  [HALF, -0.5],
  [HALF, 0.5],
  [0, 1],
  [-HALF, 0.5],
  [-HALF, -0.5]
]

const sticker = (face: readonly Point[]) => {
  const x = face.reduce((sum, point) => sum + point[0], 0) / 4
  const y = face.reduce((sum, point) => sum + point[1], 0) / 4
  return polygon(face.map(([px, py]): Point => [x + (px - x) * 0.78, y + (py - y) * 0.78]))
}

const FACES = [sticker(TOP), sticker(LEFT), sticker(RIGHT)]
const HULL = polygon(BODY)

const star = (spikes: number, inner: number, outer: number, stretch: number, random: () => number) =>
  polygon(
    range(spikes * 2).map((index): Point => {
      const radius = index % 2 ? inner * (0.92 + random() * 0.16) : outer * (0.8 + random() * 0.4)
      const [x, y] = spoke(radius, (index * 180) / spikes)
      return [x * stretch, y]
    })
  )

const buildPieces = (random: () => number, count: number, stretch: number) =>
  range(count).map((index) => {
    const distance = 92 + (index / count) ** 0.8 * 130
    const [x, y] = spoke(distance, index * 137.5 + random() * 24)
    const size = 17 + (index / count) * 22 + random() * 6
    const missing = Math.floor(random() * 6)
    return {
      transform: `translate(${(x * stretch).toFixed(1)} ${y.toFixed(1)}) rotate(${Math.round(random() * 120)}) scale(${size.toFixed(1)})`,
      faces: FACES.map((d, face) => ({ d, color: ACCENT_VARS[(index + face) % 4], face })).filter(
        ({ face }) => face !== missing
      )
    }
  })

export function PopPlate({ seed, width }: PlateArtProps) {
  const random = seededRandom(`pop:${seed}`)
  const stretch = width > 400 ? 2.1 : 1.08
  const burst = star(15, 80, 132, Math.min(stretch, 1.4), random)
  const core = star(15, 62, 104, Math.min(stretch, 1.4), random)
  const pieces = buildPieces(random, width > 400 ? 36 : 19, stretch)

  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <g transform={`translate(${width / 2} 120)`}>
        <path d={burst} fill="var(--st-a)" opacity="0.4" />
        <path d={core} fill="var(--st-a)" />
        {pieces.map(({ transform, faces }) => (
          <g key={transform} transform={transform}>
            <path d={HULL} fill="var(--st-body)" stroke="var(--st-body-lo)" strokeWidth="0.14" strokeLinejoin="round" />
            {faces.map(({ d, color, face }) => (
              <path
                key={face}
                d={d}
                fill={face === 0 ? lighten(color, 24) : `var(${color})`}
                opacity={face === 2 ? 0.74 : undefined}
              />
            ))}
          </g>
        ))}
      </g>
    </svg>
  )
}
