import { useId } from 'react'
import { range } from '../../lib/geometry'
import type { PlateArtProps } from './types'

const PITCH = 13

const buildDots = (width: number) => {
  const columns = Math.ceil(width / PITCH) + 2
  let near = ''
  for (const row of range(40)) {
    for (const column of range(columns)) {
      const x = column * PITCH + (row % 2 ? PITCH / 2 : 0) - 8
      const y = (row * PITCH) / 2 - 8
      const reach = 1 - ((x * 400 * 0.62) / width + (240 - y) * 0.95) / 470
      const wave = Math.sin(x / 52 + y / 38) * 0.16
      const size = Math.max(0, Math.min(1, 1 - reach + wave - 0.12)) * 6.4
      if (size < 0.7) continue
      near += `M${x.toFixed(1)} ${(y - size).toFixed(1)}l${size.toFixed(1)} ${size.toFixed(1)}l${(-size).toFixed(1)} ${size.toFixed(1)}l${(-size).toFixed(1)} ${(-size).toFixed(1)}Z`
    }
  }
  return near
}

export function HalftonePlate({ width }: PlateArtProps) {
  const id = useId()

  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
        <stop offset="0.2" stopColor="var(--st-c)" />
        <stop offset="0.6" stopColor="var(--st-a)" />
        <stop offset="1" stopColor="var(--st-b)" />
      </linearGradient>
      <path d={buildDots(width)} fill={`url(#${id})`} />
    </svg>
  )
}
