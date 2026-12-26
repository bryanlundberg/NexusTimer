import { useId } from 'react'
import { smoothPath } from '../../lib/contour'
import { INK } from '../../lib/contourInk'
import { range, type Point } from '../../lib/geometry'
import { deepen, lighten, type AccentVar } from '../../lib/shades'
import styles from './BriarFrame.module.css'

const RIM = [
  [-1, 0.78],
  [-0.72, 0.97],
  [-0.3, 1.02],
  [0.06, 1.13],
  [0.4, 1],
  [0.76, 0.95],
  [1, 0.76]
] as const
const SHINE = [
  [-0.66, 0.83],
  [-0.3, 0.88],
  [0.02, 0.95]
] as const

const petal = (radius: number, spread: number, inner: number) => {
  const at = (reach: number, side: number): Point => {
    const angle = (side * spread * Math.PI) / 180
    return [reach * Math.sin(angle), -reach * Math.cos(angle)]
  }
  const rim = RIM.map(([side, reach]) => at(reach * radius, side))
  return {
    outline: smoothPath([...rim, at(inner, 0.6), at(inner, -0.6)]),
    shine: smoothPath(
      SHINE.map(([side, reach]) => at(reach * radius, side)),
      false
    )
  }
}

const RINGS = [
  { count: 5, ...petal(12.2, 48, 4), spin: 0, reach: 12.6 },
  { count: 4, ...petal(9.2, 60, 3), spin: 40, reach: 9.6 },
  { count: 3, ...petal(6.5, 78, 2), spin: 15, reach: 6.8 },
  { count: 2, ...petal(4.1, 112, 0.8), spin: 70, reach: 4.4 }
]

interface BriarRoseProps {
  x: number
  y: number
  size: number
  turn: number
  tone: AccentVar
  delay: number
}

export function BriarRose({ x, y, size, turn, tone, delay }: BriarRoseProps) {
  const id = useId()

  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      <g
        className={styles.bloom}
        style={{ animationDelay: `${delay}ms` }}
        stroke={INK}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {RINGS.map(({ count, outline, shine, spin, reach }, ringIndex) => (
          <g key={spin}>
            <radialGradient id={`${id}${ringIndex}`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r={reach}>
              <stop offset=".45" stopColor={deepen(tone, 52 - ringIndex * 6)} />
              <stop offset=".78" stopColor={`var(${tone})`} />
              <stop offset="1" stopColor={lighten(tone, 34)} />
            </radialGradient>
            {range(count).map((index) => (
              <g key={index} transform={`rotate(${spin + (index * 360) / count})`}>
                <path d={outline} fill={`url(#${id}${ringIndex})`} strokeWidth=".85" />
                <path d={shine} fill="none" stroke="white" strokeWidth=".8" opacity=".6" />
              </g>
            ))}
          </g>
        ))}
        <circle r="1.7" fill={deepen(tone, 55)} strokeWidth=".5" />
      </g>
    </g>
  )
}
