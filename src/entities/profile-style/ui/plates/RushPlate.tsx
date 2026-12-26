import { polygon, range, spoke } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import type { PlateArtProps } from './types'

const TONES = [
  { fill: 'var(--st-a)', opacity: 0.32 },
  { fill: 'var(--st-c)', opacity: 1 },
  { fill: 'var(--st-a)', opacity: 1 },
  { fill: 'var(--st-b)', opacity: 1 },
  { fill: 'var(--st-ink)', opacity: 0.92 }
]

const buildLines = (seed: string, width: number) => {
  const random = seededRandom(`rush:${seed}`)
  const paths = TONES.map(() => '')
  const far = width * 0.62 + 60
  const wide = width / 400

  const line = (tone: number, angle: number, half: number, tip: number) => {
    const [, vertical] = spoke(1, angle)
    const reach = tip * (1 + (1 - Math.abs(vertical)) * (wide - 1) * 0.4)
    paths[tone] += polygon([spoke(reach, angle), spoke(far, angle - half), spoke(far, angle + half)])
  }

  const glows = wide > 1 ? 54 : 34
  const sparks = wide > 1 ? 160 : 92
  const thin = wide > 1 ? 0.52 : 1

  for (const index of range(glows))
    line(0, (index + random() * 0.7) * (360 / glows), (2.2 + random() * 3) * thin, 40 + random() * 34)
  for (const index of range(sparks)) {
    const pick = random()
    const tone = pick > 0.9 ? 4 : pick > 0.74 ? 3 : pick > 0.5 ? 1 : 2
    const half = (0.45 + random() ** 1.6 * 2.1) * thin
    line(tone, (index + random() * 0.9) * (360 / sparks), half, 62 + random() * 58)
  }

  return paths
}

export function RushPlate({ seed, width }: PlateArtProps) {
  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <g transform={`translate(${width / 2} 122)`}>
        {buildLines(seed, width).map((d, tone) => (
          <path key={tone} d={d} {...TONES[tone]} />
        ))}
      </g>
    </svg>
  )
}
