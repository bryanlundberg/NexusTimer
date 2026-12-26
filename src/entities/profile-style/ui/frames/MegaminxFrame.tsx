import { lerp, polar, polygon, range, wedge } from '../../lib/geometry'
import { darken, lighten, type AccentVar } from '../../lib/shades'
import styles from './frames.module.css'

const STEP = 72
const vertex = (index: number, radius: number) => polar(radius, index * STEP)

const BODY = polygon(range(5).map((index) => vertex(index, 65)))

const COLORS: readonly AccentVar[] = ['--st-a', '--st-b', '--st-c', '--st-d', '--st-b']

const CORNERS = range(5).map((index) => {
  const tip = vertex(index, 61.6)
  const before = lerp(tip, vertex(index + 4, 61.6), 0.27)
  const after = lerp(tip, vertex(index + 1, 61.6), 0.27)
  const center = index * STEP
  return {
    left: wedge(45.2, center - 15, center, [before, tip]),
    right: wedge(45.2, center, center + 15, [tip, after])
  }
})

const EDGES = range(5).map((index) => {
  const from = lerp(vertex(index, 61.6), vertex(index + 1, 61.6), 0.31)
  const to = lerp(vertex(index, 61.6), vertex(index + 1, 61.6), 0.69)
  return wedge(45.2, index * STEP + 17.6, (index + 1) * STEP - 17.6, [from, to])
})

export function MegaminxFrame() {
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      <g className={styles.turnFifth}>
        <path d={BODY} fill="var(--st-body)" stroke="var(--st-body-hi)" strokeWidth="0.8" />
        {CORNERS.map(({ left, right }, index) => (
          <g key={left}>
            <path d={left} fill={lighten(COLORS[index], 16)} />
            <path d={right} fill={darken(COLORS[index], 14)} />
          </g>
        ))}
        {EDGES.map((d) => (
          <path key={d} d={d} fill="var(--st-body-hi)" />
        ))}
      </g>
    </svg>
  )
}
