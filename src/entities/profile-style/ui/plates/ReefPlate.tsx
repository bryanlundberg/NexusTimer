import { useId } from 'react'
import { cachePlate } from '../../lib/plateCache'
import { waterCells } from '../../lib/plateCells'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const buildNets = cachePlate((seed, width) => {
  const random = seededRandom(`reef:${seed}`)
  const sheet = `M-99 -99H${width + 99}V339H-99Z`
  const near = sheet + waterCells({ random, width, size: width > 500 ? 62 : 52, tightness: 0.985, digits: 1 })
  const far = sheet + waterCells({ random, width, size: 84, tightness: 0.97, digits: 0 })
  return { near, far }
})

export function ReefPlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const { near, far } = buildNets(seed, width)
  const net = `#${id}net`
  const blur = `url(#${id}blur)`

  return (
    <PlateCanvas width={width}>
      <defs>
        <filter id={`${id}blur`} x="0" y="0" width="100%" height="100%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id={`${id}soft`} x="0" y="0" width="100%" height="100%">
          <feGaussianBlur stdDeviation=".7" />
        </filter>
        <path id={`${id}net`} d={near} />
        <linearGradient id={`${id}water`} x2=".25" y2="1">
          <stop stopColor={lighten('--st-b', 12)} />
          <stop offset=".42" stopColor="var(--st-a)" />
          <stop offset="1" stopColor={deepen('--st-c', 45)} />
        </linearGradient>
      </defs>
      <rect width={width} height="240" fill={`url(#${id}water)`} />
      <g fillRule="evenodd">
        <use href={net} fill={deepen('--st-c', 35)} opacity=".5" filter={blur} transform="translate(9 13)" />
        <path d={far} fill={lighten('--st-b', 45)} opacity=".6" filter={blur} />
        <use href={net} fill={lighten('--st-b', 55)} opacity=".7" filter={blur} />
        <use href={net} fill={lighten('--st-b', 88)} filter={`url(#${id}soft)`} />
      </g>
    </PlateCanvas>
  )
}
