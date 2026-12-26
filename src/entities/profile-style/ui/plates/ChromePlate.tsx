import { useId } from 'react'
import { range } from '../../lib/geometry'
import { cachePlate } from '../../lib/plateCache'
import { traceContours } from '../../lib/sceneContours'
import { TURN } from '../../lib/sceneShapes'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const REFLECTIONS: readonly (readonly [level: number, tone: string])[] = [
  [-1.5, deepen('--st-c', 80)],
  [-1.1, deepen('--st-c', 20)],
  [-0.8, lighten('--st-c', 45)],
  [-0.62, 'white'],
  [-0.5, lighten('--st-a', 50)],
  [-0.3, 'var(--st-a)'],
  [-0.13, deepen('--st-a', 60)],
  [-0.05, deepen('--st-c', 92)],
  [0.07, deepen('--st-c', 78)],
  [0.2, deepen('--st-c', 30)],
  [0.42, 'var(--st-a)'],
  [0.62, lighten('--st-b', 25)],
  [0.78, 'white'],
  [0.92, lighten('--st-b', 55)],
  [1.15, 'var(--st-a)'],
  [1.45, deepen('--st-c', 65)]
]

const BANDS = REFLECTIONS.flatMap(([level, tone], index) => {
  const [nextLevel, nextTone] = REFLECTIONS[index + 1] ?? [level, tone]
  if (nextLevel - level < 0.16) return [{ level, tone }]
  return [
    { level, tone },
    { level: level + (nextLevel - level) / 2, tone: `color-mix(in oklab, ${tone}, ${nextTone})` }
  ]
})

const buildBands = cachePlate((seed, width) => {
  const random = seededRandom(`chrome:${seed}`)
  const [first, second, third, fourth] = range(4).map(() => random() * TURN)

  const height = (x: number, y: number) => {
    const across = x + 34 * Math.sin(y / 44 + first) + 18 * Math.sin((x + y) / 43 + second)
    const down = y + 24 * Math.sin(x / 62 + third) + 12 * Math.sin((x - y * 1.4) / 37 + fourth)
    return (
      Math.sin(across / 52 + second) * Math.cos(down / 32 + first) +
      0.42 * Math.sin((across * 0.6 + down) / 27 + fourth)
    )
  }
  const shine = (x: number, y: number) =>
    19 * (height(x, y + 1) - height(x, y - 1)) + 8 * (height(x + 1, y) - height(x - 1, y))

  return traceContours(shine, { width, step: 17.5, levels: BANDS.map(({ level }) => level), skip: 2 })
})

export function ChromePlate({ seed, width }: PlateArtProps) {
  const id = useId()

  return (
    <PlateCanvas width={width}>
      <filter id={id} x="0" y="0" width="100%" height="100%">
        <feGaussianBlur stdDeviation="1.7" />
      </filter>
      <rect width={width} height="240" fill={deepen('--st-c', 88)} />
      <g filter={`url(#${id})`}>
        {buildBands(seed, width).map((d, index) => (
          <path key={index} d={d} fill={BANDS[index].tone} fillRule="evenodd" />
        ))}
      </g>
    </PlateCanvas>
  )
}
