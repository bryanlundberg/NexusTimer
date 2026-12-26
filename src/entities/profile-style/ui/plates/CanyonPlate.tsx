import { useId } from 'react'
import { range, type Point } from '../../lib/geometry'
import { compactLine } from '../../lib/platePaths'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const FLOOR = lighten('--st-b', 45)
const SHEETS = [
  'var(--st-b)',
  lighten('--st-a', 14),
  'var(--st-a)',
  deepen('--st-a', 24),
  deepen('--st-c', 34),
  deepen('--st-c', 58)
]

const buildSheets = (seed: string, width: number) => {
  const random = seededRandom(`canyon:${seed}`)
  const phase = random() * 6
  const sway = random() * 6

  return SHEETS.map((tone, index) => {
    const depth = index + 1
    const edge = (side: 1 | -1) =>
      compactLine(
        range(Math.ceil(width / 8) + 3).map((step): Point => {
          const x = step * 8 - 8
          const gap =
            7 +
            depth * 11 +
            13 * Math.sin(x / 47 + phase + depth * 0.55 * side) +
            8 * Math.sin(x / 21 + sway - depth * 0.8) +
            4 * Math.sin(x / 11 + depth * side)
          return [x, 100 + 26 * Math.sin(x / 105 + sway) + side * Math.max(2, gap)]
        })
      )
    return { tone, upper: `${edge(-1)}V-30H-20Z`, lower: `${edge(1)}V270H-20Z` }
  })
}

export function CanyonPlate({ seed, width }: PlateArtProps) {
  const id = useId()

  return (
    <PlateCanvas width={width}>
      <filter id={id} x="-10%" y="-30%" width="120%" height="160%">
        <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="black" floodOpacity=".5" />
      </filter>
      <rect width={width} height="240" fill={FLOOR} />
      {buildSheets(seed, width).map(({ tone, upper, lower }) => (
        <g key={tone} fill={tone} filter={`url(#${id})`}>
          <path d={upper} />
          <path d={lower} />
        </g>
      ))}
    </PlateCanvas>
  )
}
