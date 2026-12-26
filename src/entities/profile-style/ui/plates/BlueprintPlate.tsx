import { range } from '../../lib/geometry'
import type { PlateArtProps } from './types'

const grid = (width: number, step: number) =>
  [
    ...range(Math.ceil(width / step) + 1).map((index) => `M${index * step} 0V240`),
    ...range(Math.ceil(240 / step) + 1).map((index) => `M0 ${index * step}H${width}`)
  ].join('')

const EDGE = 84
const COS = Math.cos(Math.PI / 6)
const iso = (x: number, y: number, z: number) =>
  `${(200 + (x - y) * COS * EDGE).toFixed(1)} ${(122 + ((x + y) / 2 - z) * EDGE).toFixed(1)}`

const THIRDS = [0, 1 / 3, 2 / 3, 1]

const CUBE = THIRDS.flatMap((t) => [
  `M${iso(t, 0, 1)}L${iso(t, 1, 1)}L${iso(t, 1, 0)}`,
  `M${iso(0, t, 1)}L${iso(1, t, 1)}L${iso(1, t, 0)}`,
  `M${iso(0, 1, t)}L${iso(1, 1, t)}L${iso(1, 0, t)}`
]).join('')

const AXES = `M${iso(-0.45, 0.5, 1)}L${iso(1.45, 0.5, 1)}M${iso(0.5, -0.45, 1)}L${iso(0.5, 1.45, 1)}M200 -10V250`
const STICKER = `M${iso(2 / 3, 1 / 3, 1)}L${iso(1, 1 / 3, 1)}L${iso(1, 2 / 3, 1)}L${iso(2 / 3, 2 / 3, 1)}Z`
const FACE = `M${iso(1, 1, 1)}L${iso(1, 2 / 3, 1)}L${iso(1, 2 / 3, 2 / 3)}L${iso(1, 1, 2 / 3)}Z`

export function BlueprintPlate({ width }: PlateArtProps) {
  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <g fill="none" stroke="var(--st-a)">
        <path d={grid(width, 10)} strokeWidth="0.5" opacity="0.22" />
        <path d={grid(width, 50)} strokeWidth="0.7" opacity="0.4" />
      </g>
      <g transform={`translate(${Math.max(0, width * 0.64 - 200)} 0)`}>
        <g fill="none" stroke="var(--st-a)">
          <circle cx="200" cy="122" r="104" strokeWidth="0.9" opacity="0.8" />
          <circle cx="200" cy="122" r="112" strokeWidth="0.7" strokeDasharray="2 5" opacity="0.7" />
          <path d={AXES} strokeWidth="0.8" strokeDasharray="11 3 2 3" opacity="0.75" />
          <path d={CUBE} strokeWidth="1.5" strokeLinejoin="round" />
        </g>
        <path d={STICKER} fill="var(--st-b)" opacity="0.9" />
        <path d={FACE} fill="var(--st-a)" opacity="0.55" />
        <g fill="none" stroke="var(--st-b)" strokeWidth="1">
          <path d="M318 78V166M313 78H323M313 166H323M82 38L127 64M79 43L85 33M124 69L130 59" />
        </g>
        <g fill="var(--st-b)" fontSize="11" fontWeight="600" className="font-display">
          <text x="325" y="126">
            56 mm
          </text>
          <text x="62" y="30">
            47.5°
          </text>
        </g>
      </g>
    </svg>
  )
}
