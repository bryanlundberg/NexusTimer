import { arc, range, ring } from '../../lib/geometry'
import { darken, lighten } from '../../lib/shades'
import styles from './frames.module.css'

const COUNT = 8
const STEP = 360 / COUNT
const FIELD = range(COUNT).map((index) => arc(53.2, index * STEP + 9.5, (index + 1) * STEP - 9.5))

export function MaglevFrame() {
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      <path d={ring(44, 46.4)} fill="var(--st-body-hi)" />
      <g fill="none" stroke="var(--st-a)" strokeWidth="1.1" strokeDasharray="2.2 2.4" opacity="0.75">
        {FIELD.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      {range(COUNT).map((index) => (
        <g key={index} transform={`rotate(${index * STEP} 60 60)`}>
          <g className={styles.levitate}>
            <path d="M51.4 1.6H66L69 4.6V12H51.4Z" fill="var(--st-body)" stroke="var(--st-body-hi)" strokeWidth="0.7" />
            <path d="M52.8 3H59.6V10.6H52.8Z" fill="var(--st-a)" />
            <path d="M52.8 3H59.6V5.2H52.8Z" fill={lighten('--st-a', 40)} />
            <path d="M60.8 3H65.4L67.6 5.2V10.6H60.8Z" fill="var(--st-b)" />
            <path d="M60.8 8.8H67.6V10.6H60.8Z" fill={darken('--st-b', 24)} />
          </g>
        </g>
      ))}
    </svg>
  )
}
