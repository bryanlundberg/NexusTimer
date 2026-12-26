import { useId } from 'react'
import { range } from '../../lib/geometry'
import { toTenth } from '../../lib/platePaths'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const FAN_Y = 268

const BARBS = range(37)
  .map((index) => {
    const angle = ((index - 18) / 18) * 2.1
    const [sin, cos] = [Math.sin(angle), Math.cos(angle)]
    return `M0 46Q${toTenth(sin * 26)} ${toTenth(16 - cos * 18)} ${toTenth(sin * 44)} ${toTenth(-cos * 47 + 3)}`
  })
  .join('')

const buildRows = (width: number) => {
  const farthest = Math.hypot(width / 2, 200) + 60
  const rows: { distance: number; scale: number }[] = []
  let distance = 96
  let scale = 0.72
  while (distance < farthest) {
    rows.push({ distance, scale })
    distance += 58 * scale
    scale = Math.min(1.28, scale * 1.16)
  }
  return rows.reverse()
}

const buildFeathers = (seed: string, width: number) => {
  const random = seededRandom(`peacock:${seed}`)
  const fanX = width / 2 + (random() - 0.5) * 24

  return buildRows(width).flatMap((row, index, rows) => {
    const step = (62 * row.scale) / row.distance
    const shift = ((rows.length - index) % 2) / 2
    return range(Math.ceil(3.6 / step))
      .map((place) => {
        const angle = -1.8 + (place + shift) * step + (random() - 0.5) * step * 0.22
        const distance = row.distance + (random() - 0.5) * 16 * row.scale
        return {
          x: fanX + Math.sin(angle) * distance,
          y: FAN_Y - Math.cos(angle) * distance,
          tilt: (angle * 180) / Math.PI + (random() - 0.5) * 8,
          scale: row.scale * (0.92 + random() * 0.2)
        }
      })
      .filter(({ x, y }) => x > -60 && x < width + 60 && y > -60 && y < 270)
      .map(
        ({ x, y, tilt, scale }) =>
          `translate(${toTenth(x)} ${toTenth(y)}) rotate(${toTenth(tilt)}) scale(${scale.toFixed(2)})`
      )
  })
}

export function PeacockPlate({ seed, width }: PlateArtProps) {
  const id = useId()

  return (
    <PlateCanvas width={width}>
      <defs>
        <radialGradient id={`${id}vane`} cx=".5" cy=".42" r=".6">
          <stop stopColor="var(--st-a)" />
          <stop offset=".6" stopColor={deepen('--st-a', 48)} />
          <stop offset="1" stopColor={deepen('--st-c', 76)} />
        </radialGradient>
        <linearGradient id={`${id}eye`} x2="0" y2="1">
          <stop stopColor="var(--st-c)" />
          <stop offset="1" stopColor={deepen('--st-c', 40)} />
        </linearGradient>
        <g id={id}>
          <path
            d="M0 62C-36 44 -48 8 -41 -14C-33 -38 -14 -47 0 -48C14 -47 33 -38 41 -14C48 8 36 44 0 62Z"
            fill={`url(#${id}vane)`}
          />
          <path d={BARBS} fill="none" stroke={lighten('--st-b', 15)} strokeWidth=".9" opacity=".6" />
          <path d="M0 0V170" stroke={lighten('--st-b', 40)} strokeWidth="1.6" />
          <path
            d="M0 13C-17 9 -24 -6 -21 -19C-17 -33 -7 -37 0 -37C7 -37 17 -33 21 -19C24 -6 17 9 0 13Z"
            fill={lighten('--st-d', 20)}
          />
          <ellipse cy="-13.5" rx="16.5" ry="19" fill="var(--st-b)" />
          <ellipse cy="-12" rx="12.6" ry="14.6" fill={`url(#${id}eye)`} />
          <path
            d="M0 1C-10 -3 -10.5 -14 -5.6 -17.5C-2.8 -19 -.7 -17 0 -14C.7 -17 2.8 -19 5.6 -17.5C10.5 -14 10 -3 0 1Z"
            fill={deepen('--st-c', 82)}
          />
          <path
            d="M-9 -17Q-6 -23.5 0 -24"
            fill="none"
            stroke="white"
            strokeWidth="1.8"
            strokeLinecap="round"
            opacity=".7"
          />
        </g>
      </defs>
      <rect width={width} height="240" fill={deepen('--st-c', 78)} />
      {buildFeathers(seed, width).map((transform, index) => (
        <use key={index} href={`#${id}`} transform={transform} />
      ))}
    </PlateCanvas>
  )
}
