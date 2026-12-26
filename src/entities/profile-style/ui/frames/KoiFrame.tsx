import { smoothPath } from '../../lib/contour'
import { INK } from '../../lib/contourInk'
import { KOI_BLOTCHES, KOI_SADDLES } from '../../lib/contourKoi'
import { arc, polar, range } from '../../lib/geometry'
import { deepen, lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import { KoiFish } from './KoiFish'
import styles from './KoiFrame.module.css'
import type { LayeredFrameProps } from './types'

const WATER = smoothPath(
  range(72).map((index) => polar(59.4 + 1.5 * Math.sin(index * 5 * (Math.PI / 180) * 12), index * 5))
)
const RIPPLES = [
  [45.6, 58, 104],
  [49.4, 74, 114],
  [53, 62, 88],
  [56.4, 70, 104]
].flatMap(([radius, from, to]) => [0, 180].map((turn) => arc(radius, from + turn, to + turn)))

export function KoiFrame({ layer }: LayeredFrameProps) {
  if (layer === 'back') {
    return (
      <FrameCanvas>
        <path d={WATER} fill={deepen('--st-c', 36)} stroke={INK} strokeWidth="1.1" />
        <circle cx="60" cy="60" r="43" fill="none" stroke={lighten('--st-b', 40)} strokeWidth="1.4" />
        <g className={styles.ripple} fill="none" stroke={lighten('--st-b', 40)} strokeLinecap="round">
          {RIPPLES.map((d) => (
            <path key={d} d={d} strokeWidth="1.1" />
          ))}
        </g>
      </FrameCanvas>
    )
  }

  return (
    <FrameCanvas>
      <g className={styles.swim}>
        <KoiFish base={lighten('--st-b', 84)} patch="var(--st-a)" fin={lighten('--st-a', 62)} marks={KOI_BLOTCHES} />
        <g transform="rotate(180 60 60)">
          <KoiFish
            base={deepen('--st-c', 30)}
            patch={lighten('--st-b', 34)}
            fin={lighten('--st-c', 30)}
            marks={KOI_SADDLES}
          />
        </g>
      </g>
    </FrameCanvas>
  )
}
