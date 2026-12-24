import { polar, polygon, wedge } from '../../lib/geometry'
import { darken, lighten, type AccentVar } from '../../lib/shades'
import styles from './frames.module.css'

const TIP = 65
const FLAT = 51
const GAP = 1.5

const CORNERS: { center: number; accent: AccentVar }[] = [
  { center: -30, accent: '--st-a' },
  { center: 30, accent: '--st-a' },
  { center: 120, accent: '--st-b' },
  { center: 240, accent: '--st-b' }
]

const EDGES: { center: number; accent: AccentVar }[] = [
  { center: 75, accent: '--st-c' },
  { center: 165, accent: '--st-d' },
  { center: 195, accent: '--st-d' },
  { center: 285, accent: '--st-c' }
]

const BODY = polygon(
  [
    [-60, FLAT],
    [-30, TIP],
    [0, FLAT],
    [30, TIP],
    [60, FLAT],
    [90, FLAT],
    [120, TIP],
    [150, FLAT],
    [180, FLAT],
    [210, FLAT],
    [240, TIP],
    [270, FLAT]
  ].map(([degrees, radius]) => polar(radius + 2.6, degrees))
)

const KITES = CORNERS.map(({ center, accent }) => ({
  accent,
  left: wedge(45, center - 30 + GAP, center, [polar(FLAT, center - 30 + GAP), polar(TIP - 1, center)]),
  right: wedge(45, center, center + 30 - GAP, [polar(TIP - 1, center), polar(FLAT, center + 30 - GAP)])
}))

const WEDGES = EDGES.map(({ center, accent }) => ({
  accent,
  d: wedge(45, center - 15 + GAP, center + 15 - GAP, [polar(FLAT, center - 15 + GAP), polar(FLAT, center + 15 - GAP)])
}))

export function SquareOneFrame() {
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      <path d={BODY} fill="var(--st-body)" stroke="var(--st-body-hi)" strokeWidth="0.8" strokeLinejoin="round" />
      <g className={styles.slash}>
        {KITES.map(({ accent, left, right }) => (
          <g key={left}>
            <path d={left} fill={lighten(accent, 24)} />
            <path d={right} fill={darken(accent, 16)} />
          </g>
        ))}
        {WEDGES.map(({ accent, d }) => (
          <path key={d} d={d} fill={`var(${accent})`} />
        ))}
      </g>
    </svg>
  )
}
