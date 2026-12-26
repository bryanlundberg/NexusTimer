import { INK } from '../../lib/contourInk'
import { lighten } from '../../lib/shades'

interface MothEyeProps {
  x: number
  y: number
  size: number
  turn: number
}

export function MothEye({ x, y, size, turn }: MothEyeProps) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      <ellipse rx="6.4" ry="5" fill={INK} />
      <ellipse rx="5.2" ry="3.9" fill={lighten('--st-b', 50)} />
      <ellipse cx=".7" rx="3.7" ry="3" fill="var(--st-d)" />
      <ellipse cx="1.2" rx="2.2" ry="2" fill={INK} />
      <path d="M-3.8 .4C-3.4 -1.8 -1.4 -3 1 -3" fill="none" stroke="white" strokeWidth="1" strokeLinecap="round" />
    </g>
  )
}
