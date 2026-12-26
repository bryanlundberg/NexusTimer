import type { PlateArtProps } from './types'

const ROWS = [
  { text: "F R U R' U' F' U2 R U2 R' U' R U' R'", x: -34, y: 34, tone: 'soft' },
  { text: "R U R' U' R' F R2 U' R' U' R U R' F'", x: 18, y: 112, tone: 'solid' },
  { text: "M2 U M2 U2 M2 U M2 F R U R' U' F'", x: -62, y: 190, tone: 'outline' },
  { text: "R U2 R' U' R U' R' L' U2 L U L' U L", x: -8, y: 268, tone: 'soft' }
] as const

const TONES = {
  soft: { fill: 'var(--st-a)', opacity: 0.2 },
  solid: { fill: 'var(--st-a)', opacity: 0.95 },
  outline: { fill: 'none', stroke: 'var(--st-b)', strokeWidth: 1.6, opacity: 0.9 }
}

export function NotationPlate({ width }: PlateArtProps) {
  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <g transform={`rotate(-9 ${width / 2} 120)`} fontSize="92" fontWeight="700" className="font-display">
        {ROWS.map(({ text, x, y, tone }) => (
          <text key={text} x={x} y={y} letterSpacing="-1" {...TONES[tone]}>
            {text}
          </text>
        ))}
      </g>
    </svg>
  )
}
