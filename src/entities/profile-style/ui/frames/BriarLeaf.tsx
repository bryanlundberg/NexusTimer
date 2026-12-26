import { rounded } from '../../lib/contour'
import { INK } from '../../lib/contourInk'
import { polar } from '../../lib/geometry'
import { lighten } from '../../lib/shades'
import styles from './BriarFrame.module.css'

interface BriarLeafProps {
  degrees: number
  radius: number
  turn: number
  size: number
  delay: number
}

export function BriarLeaf({ degrees, radius, turn, size, delay }: BriarLeafProps) {
  const [x, y] = polar(radius, degrees)

  return (
    <g transform={`translate(${rounded(x)} ${rounded(y)}) rotate(${degrees + turn}) scale(${size})`}>
      <g className={styles.leaf} style={{ animationDelay: `${delay}ms` }} stroke={INK} strokeLinejoin="round">
        <path
          d="M0 0C-5 -2 -7.4 -6 -6.6 -8.6L-5.4 -8.4C-6 -11 -5 -13 -4 -14L-3 -13.4C-2.8 -16 -1.4 -18.4 0 -20C1.4 -18.4 2.8 -16 3 -13.4L4 -14C5 -13 6 -11 5.4 -8.4L6.6 -8.6C7.4 -6 5 -2 0 0Z"
          fill="var(--st-c)"
          strokeWidth=".9"
        />
        <path
          d="M0 0C5 -2 7.4 -6 6.6 -8.6L5.4 -8.4C6 -11 5 -13 4 -14L3 -13.4C2.8 -16 1.4 -18.4 0 -20Z"
          fill={lighten('--st-c', 34)}
          strokeWidth=".4"
        />
        <path d="M0 0V-17M0 -4L-4 -7M0 -4L4 -7M0 -9L-3 -12M0 -9L3 -12" fill="none" strokeWidth=".6" />
      </g>
    </g>
  )
}
