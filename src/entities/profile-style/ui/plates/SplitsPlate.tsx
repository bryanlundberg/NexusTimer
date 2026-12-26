import { useId } from 'react'
import { range } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import type { PlateArtProps } from './types'

const staircase = (random: () => number, width: number, start: number, end: number) => {
  const steps = Math.round(width / 30)
  const xs = range(steps).map((index) => index * 31 + (random() - 0.5) * 14)
  let y = start
  const path = [`M-10 ${y.toFixed(1)}`]
  const marks: { x: number; y: number }[] = []

  xs.slice(1).forEach((x, index) => {
    const remaining = steps - 1 - index
    const drop = ((end - y) / remaining) * (0.35 + random() * 1.3)
    path.push(`H${x.toFixed(1)}`)
    y += drop
    path.push(`l4 ${drop.toFixed(1)}`)
    if (drop > (end - start) / steps + 3) marks.push({ x: x + 4, y })
  })
  path.push(`H${width + 20}`)
  return { line: path.join(''), marks }
}

export function SplitsPlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const random = seededRandom(`splits:${seed}`)
  const layers = [
    { ...staircase(random, width, 18, 128), color: '--st-c', opacity: 0.3 },
    { ...staircase(random, width, 46, 168), color: '--st-a', opacity: 0.5 },
    { ...staircase(random, width, 88, 204), color: '--st-b', opacity: 0.55 }
  ]

  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      {layers.map(({ line, marks, color, opacity }, index) => (
        <g key={color}>
          <linearGradient id={`${id}-${index}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={`var(${color})`} stopOpacity={opacity} />
            <stop offset="1" stopColor={`var(${color})`} stopOpacity="0.02" />
          </linearGradient>
          <path d={`${line}V250H-10Z`} fill={`url(#${id}-${index})`} />
          <path d={line} fill="none" stroke={`var(${color})`} strokeWidth="2.6" />
          <g fill={`var(${color})`}>
            {marks.map(({ x, y }) => (
              <path key={x} d={`M${(x - 4).toFixed(1)} ${(y - 4).toFixed(1)}h8v8h-8Z`} />
            ))}
          </g>
        </g>
      ))}
    </svg>
  )
}
