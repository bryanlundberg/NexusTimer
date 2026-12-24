import { CENTER, polar, polygon, range, wedge, type Point } from '../../lib/geometry'
import { ACCENT_VARS, darken, lighten } from '../../lib/shades'
import styles from './frames.module.css'

const VERTEX = 34

const onLayer = (half: number, diagonal: number, degrees: number): Point => {
  const [x, y] = polar(1, degrees)
  const dx = Math.abs(x - CENTER)
  const dy = Math.abs(y - CENTER)
  return polar(Math.min(half / Math.max(dx, dy), diagonal / (dx + dy)), degrees)
}

const BODY = polygon(
  range(4).flatMap((side) => [onLayer(54, 90.4, side * 90 - VERTEX), onLayer(54, 90.4, side * 90 + VERTEX)])
)

const STICKERS = range(4).flatMap((side) => {
  const center = side * 90
  const edge = (degrees: number) => onLayer(51, 85.4, center + degrees)
  return [
    { side, tone: 'lit', d: wedge(45.4, center - 43.6, center - 15.6, [edge(-43.6), edge(-VERTEX), edge(-15.6)]) },
    { side, tone: 'flat', d: wedge(45.4, center - 13.4, center + 13.4, [edge(-13.4), edge(13.4)]) },
    { side, tone: 'dim', d: wedge(45.4, center + 15.6, center + 43.6, [edge(15.6), edge(VERTEX), edge(43.6)]) }
  ] as const
})

const FILL = {
  lit: (side: number) => lighten(ACCENT_VARS[side], 18),
  flat: (side: number) => `var(${ACCENT_VARS[side]})`,
  dim: (side: number) => darken(ACCENT_VARS[side], 18)
}

export function LayerFrame() {
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      <g transform="rotate(-16 60 60)">
        <g className={styles.turnQuarter}>
          <path d={BODY} fill="var(--st-body)" stroke="var(--st-body-hi)" strokeWidth="0.8" />
          {STICKERS.map(({ side, tone, d }) => (
            <path key={d} d={d} fill={FILL[tone](side)} />
          ))}
        </g>
      </g>
    </svg>
  )
}
