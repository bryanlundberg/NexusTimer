import { polar, range, ring, type Point } from '../../lib/geometry'
import { darken, lighten } from '../../lib/shades'
import styles from './frames.module.css'

const BODY = ring(44, 52)
const ARMS = [45, 135, 225, 315]

const SPRINGS = range(4).map((index) => {
  const points: Point[] = range(17).map((step) => polar(step % 2 ? 50.4 : 46, index * 90 + 22 + step * 2.9 - 45 + 0.6))
  return `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}`
})

export function CoreFrame() {
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      <path d={BODY} fill="var(--st-body)" stroke="var(--st-body-hi)" strokeWidth="0.8" />
      <g fill="none" stroke="var(--st-a)" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
        {SPRINGS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {ARMS.map((degrees) => (
        <g key={degrees} transform={`rotate(${degrees} 60 60)`}>
          <path
            d="M49.5 -1H67L71 3V18H49Z"
            fill="var(--st-body)"
            stroke="var(--st-body-hi)"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <g className={styles.screw}>
            <circle cx="60" cy="8" r="6.6" fill={darken('--st-b', 34)} />
            <circle cx="60" cy="8" r="5.2" fill="var(--st-b)" />
            <path d="M54.8 8A5.2 5.2 0 0 1 60 2.8" fill="none" stroke={lighten('--st-b', 60)} strokeWidth="1.1" />
            <path d="M56.6 8H63.4M60 4.6V11.4" stroke="var(--st-body-lo)" strokeWidth="1.9" strokeLinecap="square" />
          </g>
        </g>
      ))}
    </svg>
  )
}
