import { ring } from '../../lib/geometry'
import styles from './frames.module.css'

export function ReticleFrame() {
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      <path d={ring(44, 45.6)} fill="var(--st-ink)" opacity="0.4" />
      <g className={styles.lockOn} fill="none" strokeWidth="4.4" strokeLinejoin="miter">
        <path d="M6 38V6H38" stroke="var(--st-ink)" />
        <path d="M114 82V114H82" stroke="var(--st-ink)" />
        <path d="M82 6H100L114 20V38" stroke="var(--st-a)" />
        <path d="M38 114H20L6 100V82" stroke="var(--st-a)" />
      </g>
      <path d="M60 3V12M60 108V117M3 60H12M108 60H117" stroke="var(--st-b)" strokeWidth="2.6" />
    </svg>
  )
}
