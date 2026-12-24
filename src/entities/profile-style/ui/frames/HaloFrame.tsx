import { arc } from '../../lib/geometry'
import styles from './frames.module.css'

const DASHES = [arc(55.5, 20, 58), arc(55.5, 140, 178), arc(55.5, 260, 298)]

export function HaloFrame() {
  return (
    <>
      <span className={`${styles.haloGlow} ${styles.haloRing}`} />
      <span className={styles.haloRing} />
      <svg viewBox="0 0 120 120" className={styles.art}>
        <g className={styles.turnThird} fill="none" stroke="var(--st-ink)" strokeWidth="1.4" opacity="0.75">
          {DASHES.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </svg>
    </>
  )
}
