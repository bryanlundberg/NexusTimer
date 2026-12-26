import { linePath } from '../../lib/contour'
import { arc, polar, range } from '../../lib/geometry'
import { deepen } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import styles from './NeonSignFrame.module.css'
import { NeonTube } from './NeonTube'
import type { LayeredFrameProps } from './types'

const starRays = (x: number, y: number, long: number, short: number) =>
  range(8)
    .map((index) => {
      const angle = (index * Math.PI) / 4
      const length = index % 2 ? short : long
      return linePath([
        [x + Math.sin(angle) * 3, y - Math.cos(angle) * 3],
        [x + Math.sin(angle) * length, y - Math.cos(angle) * length]
      ])
    })
    .join('')

const [TIP_X, TIP_Y] = polar(59, 122)
const ARROW = arc(59, 324, 482)
const ARROW_HEAD = linePath([
  [TIP_X + 9.5, TIP_Y - 5],
  [TIP_X - 1, TIP_Y + 1.5],
  [TIP_X - 1, TIP_Y - 10.5]
])
const DASHES = arc(58, 226, 276) + arc(58, 152, 192)
const STAR = starRays(11, 17, 14, 8.5)
const MAIN = `${linePath([polar(52, 214)])}L${arc(47.5, 216, 562).slice(1)}L${linePath([polar(52, 204)]).slice(1)}`

const BACKING = [
  { tone: deepen('--st-c', 45), width: 13.6 },
  { tone: deepen('--st-c', 84), width: 12 }
]

export function NeonSignFrame({ layer }: LayeredFrameProps) {
  if (layer === 'front') return null

  return (
    <FrameCanvas>
      {BACKING.map(({ tone, width }) => (
        <g key={width} stroke={tone} strokeWidth={width} fill={tone} strokeLinejoin="round" strokeLinecap="round">
          <circle cx="60" cy="60" r="48" />
          <path d={ARROW + DASHES + MAIN} fill="none" />
          <path d={`${ARROW_HEAD}Z`} />
          <path d={STAR} />
        </g>
      ))}
      <NeonTube d={MAIN} tone="--st-a" width={3.6} className={styles.flick} />
      <NeonTube d={ARROW} tone="--st-b" className={`${styles.flick} ${styles.second}`} />
      <NeonTube d={ARROW_HEAD} tone="--st-b" className={`${styles.flick} ${styles.second}`} />
      <NeonTube d={DASHES} tone="--st-d" width={2.6} className={`${styles.flick} ${styles.third}`} />
      <NeonTube d={STAR} tone="--st-d" width={2.2} className={`${styles.flick} ${styles.fourth}`} />
    </FrameCanvas>
  )
}
