import { range, ring, sector } from '../../lib/geometry'
import styles from './frames.module.css'

const MOVES = "R U R' U' R' F R2 U' R' U' R U R' F'".split(' ')
const STEP = 360 / MOVES.length
const TICKS = range(MOVES.length * 4).map((index) => {
  const degrees = (index * STEP) / 4
  return sector(57.8, index % 4 ? 59 : 60.6, degrees - 0.55, degrees + 0.55)
})

export function NotationFrame() {
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      <g className={styles.turnQuarter}>
        <path d={ring(44, 57.2)} fill="var(--st-body)" />
        <g fill="var(--st-b)">
          {TICKS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g fontSize="11" fontWeight="700" textAnchor="middle" className="font-display">
          {MOVES.map((move, index) => (
            <text
              key={index}
              x={60}
              y={13.4}
              transform={`rotate(${index * STEP} 60 60)`}
              fill={index % 2 ? 'var(--st-ink)' : 'var(--st-a)'}
            >
              {move}
            </text>
          ))}
        </g>
      </g>
    </svg>
  )
}
