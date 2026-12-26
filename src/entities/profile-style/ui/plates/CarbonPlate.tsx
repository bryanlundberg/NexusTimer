import { useId } from 'react'
import type { PlateArtProps } from './types'

export function CarbonPlate({ width }: PlateArtProps) {
  const id = useId()

  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <linearGradient id={`${id}-warp`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--st-body-hi)" />
        <stop offset="1" stopColor="var(--st-body-lo)" />
      </linearGradient>
      <linearGradient id={`${id}-weft`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="var(--st-body)" />
        <stop offset="1" stopColor="var(--st-body-lo)" />
      </linearGradient>
      <pattern id={`${id}-weave`} width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill={`url(#${id}-warp)`} />
        <rect x="8" width="8" height="8" fill={`url(#${id}-weft)`} />
        <rect y="8" width="8" height="8" fill={`url(#${id}-weft)`} />
        <rect x="8" y="8" width="8" height="8" fill={`url(#${id}-warp)`} />
      </pattern>
      <rect width={width} height="240" fill={`url(#${id}-weave)`} />
      <g transform={`translate(${Math.max(0, width * 0.68 - 200)} 0)`}>
        <path d="M226 -10H296L166 250H96Z" fill="var(--st-a)" />
        <path d="M304 -10H322L192 250H174Z" fill="var(--st-b)" />
        <path d="M330 -10H336L206 250H200Z" fill="var(--st-b)" opacity="0.7" />
        <path d="M210 -10H218L88 250H80Z" fill="var(--st-ink)" opacity="0.8" />
      </g>
    </svg>
  )
}
