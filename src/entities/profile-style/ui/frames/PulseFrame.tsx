import { polar, polygon, range } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import type { FrameArtProps } from './types'
import styles from './frames.module.css'

const COUNT = 60
const STEP = 360 / COUNT
const INNER = 45

const buildBars = (seed: string) => {
  const random = seededRandom(`pulse:${seed}`)
  const phase = random() * Math.PI * 2
  const heights = range(COUNT).map((index) => {
    const wave = Math.sin((index / COUNT) * Math.PI * 6 + phase) * 0.5 + 0.5
    return 0.18 + wave * 0.42 + random() * 0.4
  })
  const peak = heights.indexOf(Math.max(...heights))

  return heights.map((height, index) => {
    const outer = INNER + 2.4 + (index === peak ? 1 : height) * 12
    const degrees = index * STEP
    const half = 1.75
    return {
      d: polygon([
        polar(INNER, degrees - half),
        polar(outer, degrees - half * 0.82),
        polar(outer - 1.6, degrees + half * 0.82),
        polar(INNER, degrees + half)
      ]),
      fill:
        index === peak
          ? 'var(--st-ink)'
          : `color-mix(in oklab, var(--st-a), var(--st-b) ${Math.round((index < COUNT / 2 ? index : COUNT - index) * (200 / COUNT))}%)`
    }
  })
}

export function PulseFrame({ seed }: FrameArtProps) {
  const bars = buildBars(seed)

  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      {bars.map(({ d, fill }, index) => (
        <path key={index} d={d} fill={fill} className={styles.bar} style={{ animationDelay: `${index * 9}ms` }} />
      ))}
    </svg>
  )
}
