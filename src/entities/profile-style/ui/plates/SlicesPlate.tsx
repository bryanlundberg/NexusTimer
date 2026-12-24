import { ACCENT_VARS } from '../../lib/shades'
import type { PlateArtProps } from './types'

const CX = 292
const CY = 214

const point = (radius: number, degrees: number) => {
  const angle = (degrees * Math.PI) / 180
  return `${(CX + radius * Math.cos(angle)).toFixed(1)} ${(CY + radius * Math.sin(angle)).toFixed(1)}`
}

const slice = (radius: number, from: number, to: number) =>
  `M${point(radius, from)}A${radius} ${radius} 0 ${to - from > 180 ? 1 : 0} 1 ${point(radius, to)}`

const LAYERS: { radius: number; from: number; to: number; color: number; opacity: number }[] = [
  { radius: 44, from: 96, to: 330, color: 1, opacity: 1 },
  { radius: 78, from: 150, to: 352, color: 0, opacity: 0.9 },
  { radius: 112, from: 118, to: 262, color: 2, opacity: 0.85 },
  { radius: 112, from: 268, to: 350, color: 0, opacity: 0.35 },
  { radius: 146, from: 166, to: 318, color: 0, opacity: 0.65 },
  { radius: 180, from: 176, to: 236, color: 1, opacity: 0.8 },
  { radius: 180, from: 240, to: 340, color: 0, opacity: 0.28 },
  { radius: 214, from: 178, to: 300, color: 2, opacity: 0.45 },
  { radius: 248, from: 184, to: 228, color: 0, opacity: 0.6 },
  { radius: 248, from: 231, to: 292, color: 3, opacity: 0.18 },
  { radius: 282, from: 180, to: 262, color: 0, opacity: 0.22 },
  { radius: 316, from: 186, to: 240, color: 1, opacity: 0.28 }
]

export function SlicesPlate({ width }: PlateArtProps) {
  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <g
        fill="none"
        strokeWidth="29"
        transform={width > 400 ? `translate(${width * 0.7} ${CY}) scale(1.3) translate(${-CX} ${-CY})` : undefined}
      >
        {LAYERS.map(({ radius, from, to, color, opacity }) => (
          <path
            key={`${radius}-${from}`}
            d={slice(radius, from, to)}
            stroke={`var(${ACCENT_VARS[color]})`}
            opacity={opacity}
          />
        ))}
      </g>
    </svg>
  )
}
