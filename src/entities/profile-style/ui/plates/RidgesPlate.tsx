import { useId } from 'react'
import { range, type Point } from '../../lib/geometry'
import { compactLine, simplifyLine, toTenth } from '../../lib/platePaths'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const BASE = deepen('--st-c', 82)

const buildRidges = (seed: string, width: number) => {
  const random = seededRandom(`ridges:${seed}`)
  const hills = range(Math.max(3, Math.round(width / 100))).map((index, _, all) => ({
    x: ((index + 0.2 + random() * 0.6) / all.length) * width,
    size: 20 + random() * 26,
    height: 0.6 + random() * 0.6,
    lean: (random() - 0.5) * 40
  }))

  return range(17).map((row) => {
    const baseline = 62 + row * 12.5
    const phase = random() * 6
    const sway = random() * 6
    const points = range(Math.ceil(width / 3) + 5).map((step): Point => {
      const x = step * 3 - 6
      const lift = hills.reduce((sum, hill) => {
        const distance = (x - hill.x - hill.lean * Math.sin(row / 4 + hill.x)) / hill.size
        return sum + hill.height * Math.exp(-(distance ** 2))
      }, 0)
      const peak = 36 + 10 * Math.sin(x / 9 + phase) + 8 * Math.sin(x / 5.5 + sway)
      return [x, baseline - lift * peak - 1.6 * Math.sin(x / 13 + sway)]
    })
    const crest = compactLine(simplifyLine(points, 0.4))
    return { crest, body: `${crest}V${toTenth(baseline + 34)}H-9Z` }
  })
}

export function RidgesPlate({ seed, width }: PlateArtProps) {
  const id = useId()

  return (
    <PlateCanvas width={width}>
      <linearGradient id={`${id}crest`} gradientUnits="userSpaceOnUse" x1="0" x2="300" spreadMethod="reflect">
        <stop stopColor="var(--st-a)" />
        <stop offset=".5" stopColor={lighten('--st-b', 45)} />
        <stop offset="1" stopColor="var(--st-c)" />
      </linearGradient>
      <linearGradient id={`${id}body`} x2="0" y2="1">
        <stop stopColor="var(--st-a)" />
        <stop offset=".3" stopColor={`color-mix(in oklab, var(--st-c), ${BASE} 45%)`} />
        <stop offset=".72" stopColor={BASE} />
      </linearGradient>
      <rect width={width} height="240" fill={BASE} />
      {buildRidges(seed, width).map(({ crest, body }, row) => (
        <g key={row} strokeLinejoin="round">
          <path d={body} fill={`url(#${id}body)`} />
          <path d={crest} fill="none" stroke={`url(#${id}crest)`} strokeWidth="2.1" />
        </g>
      ))}
    </PlateCanvas>
  )
}
