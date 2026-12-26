import { ring } from '../../lib/geometry'
import { darken, lighten } from '../../lib/shades'
import styles from './frames.module.css'

export function PyraminxFrame() {
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      <path d={ring(44, 47)} fill="var(--st-body)" />
      {[0, 120, 240].map((degrees) => (
        <g key={degrees} transform={`rotate(${degrees} 60 60)`}>
          <path
            d="M60 -9L78.5 22A44 44 0 0 0 41.5 22Z"
            fill="var(--st-body)"
            stroke="var(--st-body-hi)"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <g className={styles.tip}>
            <path d="M60 -5.2L66.3 5.4H53.7Z" fill={lighten('--st-a', 20)} />
            <path d="M60 -5.2L66.3 5.4H60Z" fill="var(--st-a)" />
          </g>
          <path d="M52.6 7L58.9 17.4H46.4Z" fill="var(--st-b)" />
          <path d="M67.4 7L73.6 17.4H61.1Z" fill={darken('--st-b', 18)} />
          <path d="M54.6 7H65.4L60 16Z" fill="var(--st-c)" />
        </g>
      ))}
    </svg>
  )
}
