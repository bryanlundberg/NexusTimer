import { useId } from 'react'
import { range } from '../../lib/geometry'
import { TURN, tenths } from '../../lib/sceneShapes'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const PINS = 84
const THREADS = [lighten('--st-b', 20), 'var(--st-a)', lighten('--st-c', 25), lighten('--st-d', 35)]
const MULTIPLIERS = [2, 3, 4, 5]

const buildRings = (seed: string, width: number) => {
  const random = seededRandom(`string-art:${seed}`)
  const first = Math.floor(random() * 4)
  const count = Math.round(width / 105)

  return range(count).map((index) => {
    const radius = 88 + random() * 26
    const start = random() * TURN
    const pin = (position: number) => {
      const angle = (position / PINS) * TURN + start
      return `${tenths(radius * Math.cos(angle))} ${tenths(radius * Math.sin(angle))}`
    }
    const multiplier = MULTIPLIERS[(index + first) % 4]
    return {
      x: ((index + 0.1 + random() * 0.8) / count) * width,
      y: index % 2 ? 150 + random() * 34 : 50 + random() * 34,
      tone: THREADS[(index * 3 + first) % 4],
      strings: range(PINS)
        .map((position) => `M${pin(position)}L${pin(position * multiplier)}`)
        .join(''),
      nails: range(PINS / 2)
        .map((position) => `M${pin(position * 2)}h0`)
        .join('')
    }
  })
}

export function StringArtPlate({ seed, width }: PlateArtProps) {
  const id = useId()

  return (
    <PlateCanvas width={width}>
      <radialGradient id={id} cx=".5" cy=".3" r=".8">
        <stop stopColor={deepen('--st-c', 66)} />
        <stop offset="1" stopColor={deepen('--st-a', 86)} />
      </radialGradient>
      <rect width={width} height="240" fill={`url(#${id})`} />
      {buildRings(seed, width).map(({ x, y, tone, strings, nails }, index) => (
        <g key={index} transform={`translate(${tenths(x)} ${tenths(y)})`} fill="none" strokeLinecap="round">
          <path d={strings} transform="translate(2 4)" stroke="black" strokeOpacity=".4" />
          <path d={strings} stroke={tone} strokeWidth="1.1" />
          <path d={nails} stroke="white" strokeWidth="2.6" />
        </g>
      ))}
    </PlateCanvas>
  )
}
