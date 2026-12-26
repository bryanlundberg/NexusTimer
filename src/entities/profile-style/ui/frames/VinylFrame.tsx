import { useId } from 'react'
import { linePath, rounded } from '../../lib/contour'
import { polar, range, ring, sector } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import type { LayeredFrameProps } from './types'
import styles from './VinylFrame.module.css'

const ARM = 'M121 4C124 30 124 44 117 56L107 73'
const GROOVES = ring(47, 60.6)
const TRACK_GAP = 5

const spillInk = (seed: string) => {
  const random = seededRandom(seed)
  return range(16).map((index) => {
    const start = index * 22.5 + random() * 14
    const width = 3 + random() * 8
    const twist = 12 + random() * 12
    const outward = range(9).map((step) => polar(44 + step * 2.1, start + (step / 8) * twist))
    const inward = range(9).map((step) =>
      polar(61 - step * 2.1, start + width * (0.3 + (8 - step) / 9) + ((8 - step) / 8) * twist)
    )
    return `${linePath([...outward, ...inward])}Z`
  })
}
const SPLASHES = spillInk('vinyl')
const MAIN_INK = SPLASHES.filter((_, index) => index % 3 !== 0).join('')
const ACCENT_INK = SPLASHES.filter((_, index) => index % 3 === 0).join('')

export function VinylFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'front') {
    return (
      <FrameCanvas>
        <g className={styles.tonearm}>
          <path d="M114 62L105 76" fill="none" stroke="black" strokeWidth="6" opacity=".4" strokeLinecap="round" />
          <path d={ARM} fill="none" stroke={deepen('--st-c', 80)} strokeWidth="4" />
          <path d={ARM} fill="none" stroke={lighten('--st-c', 72)} strokeWidth="2.8" />
          <path d={ARM} fill="none" stroke="white" strokeWidth=".9" transform="translate(-.6 0)" />
          <g transform="translate(107 73) rotate(30)">
            <path
              d="M-3.5 -3H3.5L4 7L2 10H-2L-4 7Z"
              fill="var(--st-b)"
              stroke={deepen('--st-c', 80)}
              strokeWidth=".7"
            />
            <path d="M-1.8 -1V6" stroke="white" strokeWidth=".9" opacity=".7" />
          </g>
          <circle cx="121" cy="4" r="8.5" fill={deepen('--st-c', 70)} />
          <circle cx="121" cy="4" r="7" fill={lighten('--st-c', 55)} />
          <circle cx="121" cy="4" r="4" fill="var(--st-b)" />
          <path d="M115.7 1.5A6 6 0 0 1 121 -2" stroke="white" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </g>
      </FrameCanvas>
    )
  }

  return (
    <FrameCanvas>
      <circle cx="60" cy="60" r="62" fill={deepen('--st-c', 72)} />
      <g className={styles.disc}>
        <circle cx="60" cy="60" r="61" fill={deepen('--st-c', 58)} />
        <path d={MAIN_INK} fill="var(--st-a)" />
        <path d={ACCENT_INK} fill="var(--st-b)" />
      </g>
      <g fill="none" stroke="black">
        {range(13).map((index) => (
          <circle
            key={index}
            cx="60"
            cy="60"
            r={rounded(47.5 + index * 1.05)}
            strokeWidth={index === TRACK_GAP ? 1.3 : 0.45}
            opacity={index === TRACK_GAP ? 0.7 : 0.55}
          />
        ))}
      </g>
      <filter id={`${id}blur`} x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur stdDeviation="1.9" />
      </filter>
      <mask id={`${id}mask`}>
        <path d={GROOVES} fill="white" />
      </mask>
      <g mask={`url(#${id}mask)`}>
        <g filter={`url(#${id}blur)`} fill="white">
          <path d={sector(30, 70, 308, 322)} opacity=".9" />
          <path d={sector(30, 70, 130, 141)} opacity=".6" />
          <path d={sector(30, 70, 334, 340)} opacity=".6" />
          <path d={sector(30, 70, 150, 155)} opacity=".4" />
        </g>
      </g>
      <circle cx="60" cy="60" r="60.8" fill="none" stroke={lighten('--st-a', 45)} strokeWidth=".8" />
      <circle cx="60" cy="60" r="46" fill="var(--st-b)" />
      <circle cx="60" cy="60" r="43.6" fill={deepen('--st-c', 70)} />
    </FrameCanvas>
  )
}
