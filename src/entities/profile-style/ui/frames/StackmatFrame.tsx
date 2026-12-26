import { arc, range, ring, sector } from '../../lib/geometry'
import styles from './frames.module.css'

const BODY = ring(44, 56.5)
const PADS = [sector(46.6, 54, 40, 140, 3), sector(46.6, 54, 220, 320, 3)]
const RIDGES = [...range(11).map((i) => 48 + i * 8.4), ...range(11).map((i) => 228 + i * 8.4)].map((degrees) =>
  sector(47.4, 53.2, degrees - 0.7, degrees + 0.7)
)

export function StackmatFrame() {
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      <path d={BODY} fill="var(--st-body)" />
      <path d={arc(56.1, 205, 335)} fill="none" stroke="var(--st-body-hi)" strokeWidth="0.9" />
      <path d={PADS[0]} fill="var(--st-a)" />
      <path d={PADS[1]} fill="var(--st-b)" />
      <g fill="var(--st-body-lo)" opacity="0.35">
        {RIDGES.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path d="M40 0H75L80 5V14H45L40 9Z" fill="var(--st-body)" stroke="var(--st-body-hi)" strokeWidth="0.9" />
      <circle className={styles.ledWait} cx="52" cy="7" r="3.1" fill="oklch(0.64 0.23 27)" />
      <circle className={styles.ledReady} cx="68" cy="7" r="3.1" fill="oklch(0.8 0.21 148)" opacity="0.3" />
      <path d="M37 103H78L83 108V119H42L37 114Z" fill="var(--st-lcd)" stroke="var(--st-body-hi)" strokeWidth="0.9" />
      <text
        x="60"
        y="115.2"
        textAnchor="middle"
        fontSize="12"
        fontWeight="700"
        letterSpacing="0.6"
        fill="var(--st-lcd-ink)"
        className="font-display"
      >
        0.00
      </text>
    </svg>
  )
}
