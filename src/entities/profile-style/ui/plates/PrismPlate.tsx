import { useId } from 'react'
import { range } from '../../lib/geometry'
import type { AccentVar } from '../../lib/shades'
import type { PlateArtProps } from './types'

const APEX = { x: 200, y: 30 }
const BASE = 170
const SLOPE = 80 / (BASE - APEX.y)

const rightFace = (y: number) => APEX.x + (y - APEX.y) * SLOPE
const leftFace = (y: number) => APEX.x - (y - APEX.y) * SLOPE

const COLORS: AccentVar[] = ['--st-c', '--st-a', '--st-b', '--st-d', '--st-a', '--st-c']
const FACE_FROM = 84
const FACE_STEP = 8
const FAR_FROM = 6
const FAR_STEP = 40

const beam = (index: number, reach: number) => {
  const near = FACE_FROM + index * FACE_STEP
  const slope = (FAR_FROM + index * FAR_STEP - near) / 180
  const spread = (FAR_STEP - FACE_STEP) / 180
  const run = reach - rightFace(near)
  const far = near + slope * run
  return `M${rightFace(near).toFixed(1)} ${near}L${reach} ${far.toFixed(1)}V${(far + FACE_STEP + spread * run).toFixed(1)}L${rightFace(near + FACE_STEP).toFixed(1)} ${near + FACE_STEP}Z`
}

const FACE_TO = FACE_FROM + FACE_STEP * COLORS.length
const ENTRY = `${leftFace(118).toFixed(1)} 118L${leftFace(126).toFixed(1)} 126`

export function PrismPlate({ width }: PlateArtProps) {
  const id = useId()
  const shift = Math.max(0, width * 0.56 - 200)
  const reach = width - shift + 20

  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <g transform={`translate(${shift} 0)`}>
        <path d={`M${APEX.x} ${APEX.y}L280 ${BASE}H120Z`} fill="var(--st-ink)" opacity="0.12" />
        <path
          d={`M${ENTRY}L${rightFace(FACE_TO).toFixed(1)} ${FACE_TO}L${rightFace(FACE_FROM).toFixed(1)} ${FACE_FROM}Z`}
          fill="var(--st-ink)"
          opacity="0.3"
        />
        {COLORS.map((color, index) => (
          <g key={index}>
            <linearGradient id={`${id}-${index}`} x1="230" y1="0" x2={reach} y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor={`var(${color})`} stopOpacity="1" />
              <stop offset="1" stopColor={`var(${color})`} stopOpacity="0.45" />
            </linearGradient>
            <path d={beam(index, reach)} fill={`url(#${id}-${index})`} />
          </g>
        ))}
        <linearGradient id={`${id}-in`} x1={-shift} y1="0" x2="150" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--st-ink)" stopOpacity="0.25" />
          <stop offset="1" stopColor="var(--st-ink)" stopOpacity="0.95" />
        </linearGradient>
        <path d={`M${ENTRY}L${-shift - 10} ${190 + shift * 0.34}V${176 + shift * 0.34}Z`} fill={`url(#${id}-in)`} />
        <path
          d={`M${APEX.x} ${APEX.y}L280 ${BASE}H120Z`}
          fill="none"
          stroke="var(--st-ink)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  )
}
