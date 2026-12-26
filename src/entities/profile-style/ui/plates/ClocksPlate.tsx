import { polygon, range, spoke, type Point } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import type { PlateArtProps } from './types'

const PITCH = 78
const RADIUS = 33
const TILT = -9
const FACES = ['--st-a', '--st-body', '--st-c', '--st-b', '--st-body'] as const

const disc = (x: number, y: number, radius: number) =>
  `M${x - radius} ${y}a${radius} ${radius} 0 1 1 ${radius * 2} 0a${radius} ${radius} 0 1 1 ${-radius * 2} 0`

const buildDials = (seed: string, width: number) => {
  const random = seededRandom(`clocks:${seed}`)
  const faces = new Map<string, string>()
  const marks = { plain: '', bright: '' }
  const dials: Point[] = []

  for (const row of range(4)) {
    for (const column of range(Math.ceil(width / PITCH) + 2)) {
      const x = column * PITCH - (row % 2 ? 0 : PITCH / 2)
      const y = row * PITCH + 3
      const face = FACES[(column + row * 2) % FACES.length]
      const hour = Math.floor(random() * 12) * 30
      const hand = [spoke(28, hour), spoke(6, hour + 118), spoke(6, hour + 242)]
      dials.push([x, y])
      faces.set(face, (faces.get(face) ?? '') + disc(x, y, RADIUS))
      marks[face === '--st-body' ? 'plain' : 'bright'] +=
        polygon(hand.map(([dx, dy]): Point => [x + dx, y + dy])) + disc(x, y, 7)
    }
  }

  return { faces: [...faces], marks, dials }
}

export function ClocksPlate({ seed, width }: PlateArtProps) {
  const { faces, marks, dials } = buildDials(seed, width)

  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <g transform={`rotate(${TILT} ${width / 2} 120)`}>
        {faces.map(([face, d]) => (
          <path
            key={face}
            d={d}
            fill={`var(${face})`}
            stroke={face === '--st-body' ? 'var(--st-body-hi)' : undefined}
            strokeWidth="2.6"
          />
        ))}
        <path d={marks.bright} fill="var(--st-body)" />
        <path d={marks.plain} fill="var(--st-a)" />
        <g
          fill="none"
          stroke="var(--st-ink)"
          strokeWidth="3.4"
          strokeDasharray="0 1"
          strokeLinecap="round"
          opacity="0.55"
        >
          {dials.map(([x, y]) => (
            <circle key={`${x}:${y}`} cx={x} cy={y} r={RADIUS + 4.6} pathLength="12" />
          ))}
        </g>
      </g>
    </svg>
  )
}
