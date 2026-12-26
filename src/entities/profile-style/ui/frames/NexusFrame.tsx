import { darken, lighten } from '../../lib/shades'
import styles from './frames.module.css'

export function NexusFrame() {
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      <g>
        <path d="M25.3 21.1L32.35 25.2L16 34.6L8.9 30.5Z" fill="var(--st-body-hi)" />
        <path d="M8.9 30.5L16 34.6V85.4L8.9 89.5Z" fill="var(--st-body)" />
        <path d="M8.9 89.5L16 85.4L60 110.8V119Z" fill="var(--st-body-lo)" />
        <path d="M60 119V110.8L104 85.4L111.1 89.5Z" fill="var(--st-body)" />
        <path d="M111.1 89.5L104 85.4V65.7L111.1 69.8Z" fill="var(--st-body-hi)" />
      </g>
      <g className={styles.slideUp}>
        <path d="M41.1 11.9L60 1V9.2L48.2 16Z" fill={lighten('--st-a', 34)} />
        <path d="M60 1L111.1 30.5L104 34.6L60 9.2Z" fill="var(--st-a)" />
        <path d="M111.1 30.5V52.4L104 48.3V34.6Z" fill={darken('--st-a', 26)} />
      </g>
      <path
        d="M25.3 21.1L8.9 30.5V89.5L60 119L111.1 89.5V69.8M41.1 11.9L60 1L111.1 30.5V52.4"
        fill="none"
        stroke="var(--st-ink)"
        strokeWidth="0.9"
        opacity="0.45"
      />
    </svg>
  )
}
