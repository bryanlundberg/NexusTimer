import { useId } from 'react'
import { range } from '../../lib/geometry'
import type { PlateArtProps } from './types'

const CY = 104

const loop = (reach: number, cx: number) => {
  const side = (direction: 1 | -1) => {
    const points = range(41).map((index) => {
      const theta = (index / 40) * Math.PI
      const radius = reach * Math.sin(theta) ** 2
      return `${(cx + direction * radius * Math.sin(theta)).toFixed(1)} ${(CY - radius * Math.cos(theta) * 1.25).toFixed(1)}`
    })
    return `M${points.join('L')}`
  }
  return side(1) + side(-1)
}

const REACHES = [46, 70, 98, 130, 168, 214, 270, 340, 430]

export function FieldPlate({ width }: PlateArtProps) {
  const id = useId()
  const cx = Math.max(200, width * 0.62)
  const reaches = width > 400 ? [...REACHES, 540, 680, 860] : REACHES

  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="240" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="var(--st-a)" />
        <stop offset="0.44" stopColor="var(--st-b)" />
        <stop offset="0.9" stopColor="var(--st-c)" />
      </linearGradient>
      <g fill="none" stroke={`url(#${id})`}>
        {reaches.map((reach, index) => (
          <path
            key={reach}
            d={loop(reach, cx)}
            strokeWidth={Math.max(0.8, 3.4 - index * 0.26)}
            opacity={1 - index * 0.07}
          />
        ))}
        <path d={`M${cx} -10V250`} strokeWidth="2.6" />
      </g>
    </svg>
  )
}
