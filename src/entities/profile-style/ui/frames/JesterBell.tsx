import { useId } from 'react'
import { INK } from '../../lib/contourInk'
import { lighten } from '../../lib/shades'
import styles from './JesterFrame.module.css'

export function JesterBell({ x, y, turn = 0 }: { x: number; y: number; turn?: number }) {
  const id = useId()

  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <g className={styles.jingle} stroke={INK} strokeWidth=".9" strokeLinecap="round">
        <radialGradient id={id} cx=".34" cy=".28">
          <stop stopColor="white" />
          <stop offset=".35" stopColor={lighten('--st-b', 45)} />
          <stop offset="1" stopColor="var(--st-b)" />
        </radialGradient>
        <circle cy="4" r="5.2" fill={`url(#${id})`} />
        <path d="M-5 3.6Q0 5.6 5 3.6" fill="none" />
        <path d="M0 6V9" strokeWidth="1.3" />
      </g>
    </g>
  )
}
