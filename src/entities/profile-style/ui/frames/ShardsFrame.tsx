import { polar, polygon } from '../../lib/geometry'
import { darken, lighten, type AccentVar } from '../../lib/shades'
import styles from './frames.module.css'

interface Shard {
  angle: number
  lean: number
  length: number
  width: number
  accent: AccentVar
}

const SHARDS: Shard[] = [
  { angle: 194, lean: -7, length: 8, width: 6.5, accent: '--st-c' },
  { angle: 268, lean: 7, length: 9, width: 6.5, accent: '--st-c' },
  { angle: 206, lean: -6, length: 14, width: 7.5, accent: '--st-b' },
  { angle: 256, lean: 6, length: 15, width: 7.5, accent: '--st-b' },
  { angle: 219, lean: -3, length: 20, width: 8.5, accent: '--st-a' },
  { angle: 244, lean: 4, length: 18, width: 8, accent: '--st-c' },
  { angle: 231, lean: 0, length: 26, width: 9, accent: '--st-a' },
  { angle: 19, lean: -6, length: 8, width: 6.5, accent: '--st-c' },
  { angle: 72, lean: 6, length: 8, width: 6, accent: '--st-b' },
  { angle: 31, lean: -4, length: 14, width: 7.5, accent: '--st-b' },
  { angle: 60, lean: 5, length: 13, width: 7, accent: '--st-c' },
  { angle: 45, lean: 0, length: 21, width: 8.5, accent: '--st-a' }
]

const FACETS = SHARDS.map(({ angle, lean, length, width, accent }) => {
  const base = 43.6
  const waist = base + length * 0.42
  const tip = polar(base + length, angle + lean)
  const ridge = polar(waist + length * 0.1, angle + lean * 0.4 + width * 0.18)
  const left = [polar(base, angle - width), polar(waist, angle - width * 0.82 + lean * 0.4)] as const
  const right = [polar(base, angle + width), polar(waist, angle + width * 0.82 + lean * 0.4)] as const
  const foot = polar(base, angle + width * 0.18)
  return {
    accent,
    left: polygon([left[0], left[1], ridge, foot]),
    right: polygon([right[0], right[1], ridge, foot]),
    tipLeft: polygon([left[1], tip, ridge]),
    tipRight: polygon([right[1], tip, ridge])
  }
})

export function ShardsFrame() {
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      <circle cx="60" cy="60" r="44.4" fill="none" stroke="var(--st-body-hi)" strokeWidth="1.4" />
      {FACETS.map(({ accent, left, right, tipLeft, tipRight }, index) => (
        <g
          key={left}
          className={styles.shard}
          style={{ animationDelay: `${index * 26}ms` }}
          stroke="var(--st-body-lo)"
          strokeWidth="0.35"
          strokeLinejoin="round"
        >
          <path d={left} fill={lighten(accent, 20)} />
          <path d={right} fill={darken(accent, 30)} />
          <path d={tipLeft} fill={lighten(accent, 62)} />
          <path d={tipRight} fill={`var(${accent})`} />
        </g>
      ))}
    </svg>
  )
}
