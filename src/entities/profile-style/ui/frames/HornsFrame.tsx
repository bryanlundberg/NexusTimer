import { useId } from 'react'
import { arc, polygon, range, type Point } from '../../lib/geometry'
import { ribbon, ribbonLane } from '../../lib/ribbon'
import { coords, polyline } from '../../lib/ribbonPath'
import { deepen, lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import styles from './HornsFrame.module.css'
import type { LayeredFrameProps } from './types'

const EDGE = deepen('--st-c', 72)
const STEPS = 32
const TAIL = 'M88 92C104 112 122 104 117 88C114 78 119 71 125 72'

const CURVE: readonly [Point, Point, Point, Point] = [
  [45, 33],
  [8, 27],
  [-16, 8],
  [3, -14]
]

const curvePoint = (progress: number): Point => {
  const rest = 1 - progress
  const along = (axis: 0 | 1) =>
    rest ** 3 * CURVE[0][axis] +
    3 * rest * rest * progress * CURVE[1][axis] +
    3 * rest * progress * progress * CURVE[2][axis] +
    progress ** 3 * CURVE[3][axis]
  return [along(0), along(1)]
}

const HORN = ribbon(
  range(STEPS + 1).map((step) => curvePoint(step / STEPS)),
  (progress) => 12.4 * (1 - progress) ** 0.76 + 0.15
)

const SHADOW = polygon([...ribbonLane(HORN, 1, 0.1, 0, STEPS + 1), ...ribbonLane(HORN, 1, 1, 0, STEPS + 1).reverse()])

const RIDGES = [7, 11, 15, 19, 23].map((step) => {
  const [left, right] = HORN.sides[step]
  return `M${coords(left)}Q${coords(HORN.spine[step + 3])} ${coords(right)}`
})

const SHINE = polyline(ribbonLane(HORN, 0, 0.55, 5, 29))

export function HornsFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'front') {
    return (
      <FrameCanvas>
        <circle cx="60" cy="60" r="43.8" fill="none" stroke="var(--st-a)" strokeWidth="3.4" />
        <path
          d={arc(44.2, 292, 338)}
          fill="none"
          stroke={lighten('--st-b', 65)}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path d={arc(45.4, 90, 270)} fill="none" stroke={EDGE} strokeWidth="1" />
      </FrameCanvas>
    )
  }

  const horn = (
    <g className={styles.horn}>
      <path d={HORN.outline} fill={`url(#${id})`} stroke={EDGE} strokeWidth="1.2" strokeLinejoin="round" />
      <path d={SHADOW} fill={EDGE} opacity="0.42" />
      {RIDGES.map((ridge) => (
        <path key={ridge} d={ridge} fill="none" stroke={EDGE} strokeWidth="1.2" opacity="0.8" />
      ))}
      <path d={SHINE} fill="none" stroke="white" strokeWidth="1.7" strokeLinecap="round" opacity="0.65" />
    </g>
  )

  return (
    <FrameCanvas>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="32" x2="4" y1="32" y2="-12">
        <stop stopColor={deepen('--st-c', 40)} />
        <stop offset="0.5" stopColor="var(--st-a)" />
        <stop offset="1" stopColor={lighten('--st-b', 60)} />
      </linearGradient>
      <g className={styles.tail} fill="none" strokeLinecap="round">
        <path d={TAIL} stroke={EDGE} strokeWidth="7" />
        <path d={TAIL} stroke="var(--st-a)" strokeWidth="4.8" />
        <path d="M89 91C105 110 120 103 115.6 89" stroke={lighten('--st-b', 40)} strokeWidth="1.1" opacity="0.8" />
        <path
          d="M116 76C117 63 124 57 135 55C137 66 133 75 126 81C124 76 121 75 116 76Z"
          fill="var(--st-a)"
          stroke={EDGE}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </g>
      {horn}
      <g transform="translate(120 0) scale(-1 1)">{horn}</g>
      <circle cx="60" cy="60" r="46.4" fill={EDGE} />
    </FrameCanvas>
  )
}
