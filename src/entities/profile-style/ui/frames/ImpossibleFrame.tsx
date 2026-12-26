import { useId } from 'react'
import { linePath, rounded } from '../../lib/contour'
import { CENTER, polygon, range, type Point } from '../../lib/geometry'
import { deepen, lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import styles from './ImpossibleFrame.module.css'
import type { LayeredFrameProps } from './types'

const TONES = ['--st-a', '--st-b', '--st-c'] as const
const [INNER, MIDDLE, OUTER] = [43, 50.5, 58.5]

const sideAngle = (side: number) => ((side + 0.5) * Math.PI) / 3

const corner = (side: number, offset: number, otherSide: number, otherOffset: number): Point => {
  const [first, second] = [sideAngle(side), sideAngle(otherSide)]
  const determinant = Math.sin(second - first)
  return [
    CENTER + (offset * Math.sin(second) - otherOffset * Math.sin(first)) / determinant,
    CENTER + (offset * Math.cos(second) - otherOffset * Math.cos(first)) / determinant
  ]
}

const HEXAGON = polygon(range(6).map((side) => corner(side, 48, side + 1, 48)))

const BEAMS = range(6).map((side) => ({
  side,
  tone: TONES[side % 3],
  start: corner(side, MIDDLE, side - 1, OUTER).map((value) => rounded(value)),
  end: corner(side + 1, INNER, side + 2, INNER).map((value) => rounded(value)),
  outline: polygon([
    corner(side, OUTER, side - 1, OUTER + 4),
    corner(side, OUTER, side + 1, MIDDLE),
    corner(side + 1, MIDDLE, side + 2, INNER),
    corner(side + 1, INNER, side + 2, INNER),
    corner(side + 1, INNER, side, MIDDLE),
    corner(side, MIDDLE, side - 1, OUTER + 4)
  ]),
  outerEdge: linePath([corner(side, OUTER - 1.1, side - 1, OUTER + 3), corner(side, OUTER - 1.1, side + 1, MIDDLE)]),
  innerEdge: linePath([
    corner(side + 1, MIDDLE - 1, side, MIDDLE - 1.2),
    corner(side + 1, MIDDLE - 1, side + 2, INNER + 1)
  ])
}))

export function ImpossibleFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'front') return null

  return (
    <FrameCanvas>
      <path d={HEXAGON} fill={deepen('--st-c', 78)} />
      <g className={styles.turn}>
        {BEAMS.map(({ side, tone, start, end, outline, outerEdge, innerEdge }) => (
          <g key={side}>
            <linearGradient
              id={`${id}${side}`}
              gradientUnits="userSpaceOnUse"
              x1={start[0]}
              y1={start[1]}
              x2={end[0]}
              y2={end[1]}
            >
              <stop stopColor={lighten(tone, 45)} />
              <stop offset=".5" stopColor={`var(${tone})`} />
              <stop offset="1" stopColor={deepen(tone, 55)} />
            </linearGradient>
            <path
              d={outline}
              fill={`url(#${id}${side})`}
              stroke={deepen('--st-c', 80)}
              strokeWidth=".9"
              strokeLinejoin="round"
            />
            <path d={outerEdge} stroke="white" strokeWidth=".9" opacity=".7" />
            <path d={innerEdge} stroke={lighten(tone, 60)} strokeWidth=".6" opacity=".55" />
          </g>
        ))}
      </g>
    </FrameCanvas>
  )
}
