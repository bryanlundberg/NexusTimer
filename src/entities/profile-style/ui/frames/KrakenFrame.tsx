import { arc, polar, range, type Point } from '../../lib/geometry'
import { ribbon, ribbonLane, ribbonPoint } from '../../lib/ribbon'
import { fixed, polyline } from '../../lib/ribbonPath'
import { deepen, lighten, type AccentVar } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import styles from './KrakenFrame.module.css'
import type { LayeredFrameProps } from './types'

interface Arm {
  angle: number
  way: 1 | -1
  size: number
  tone: AccentVar
}

const EDGE = deepen('--st-c', 68)

const ARMS: readonly Arm[] = [
  { angle: -20, way: -1, size: 1.02, tone: '--st-c' },
  { angle: 20, way: 1, size: 1.02, tone: '--st-a' },
  { angle: 57, way: 1, size: 1.04, tone: '--st-c' },
  { angle: 94, way: 1, size: 1, tone: '--st-a' },
  { angle: 134, way: 1, size: 0.8, tone: '--st-c' },
  { angle: -134, way: -1, size: 0.8, tone: '--st-a' },
  { angle: -94, way: -1, size: 1, tone: '--st-c' },
  { angle: -57, way: -1, size: 1.04, tone: '--st-a' }
]

const armSpine = ({ angle, way, size }: Arm) => {
  const points: Point[] = []
  let [x, y] = polar(39, angle)
  let direction = ((angle - 90) * Math.PI) / 180 + way * 1.25
  range(64).forEach((step) => {
    points.push([x, y])
    direction -= way * (step < 30 ? 0.03 : 0.05 + ((step - 30) / 33) ** 1.6 * 0.3)
    x += Math.cos(direction) * 1.02 * size
    y += Math.sin(direction) * 1.02 * size
  })
  return points
}

const TENTACLES = ARMS.map((arm, index) => {
  const { way, size, tone } = arm
  const shape = ribbon(armSpine(arm), (progress) => (8.6 * (1 - progress) ** 0.85 + 0.8) * (0.55 + size * 0.45))
  const [inner, outer] = way > 0 ? ([1, 0] as const) : ([0, 1] as const)
  return {
    tone,
    outline: shape.outline,
    shine: polyline(ribbonLane(shape, inner, 0.55, 2, 52)),
    suckers: range(10).map((cup) => {
      const [x, y] = ribbonPoint(shape, 5 + cup * 4, outer, 0.52)
      return { x: fixed(x), y: fixed(y), radius: fixed((2.15 - cup * 0.16) * size) }
    }),
    delay: `${index * 40}ms`
  }
})

const STACK = [
  ...TENTACLES.filter(({ tone }) => tone === '--st-c'),
  ...TENTACLES.filter(({ tone }) => tone === '--st-a')
]

export function KrakenFrame({ layer }: LayeredFrameProps) {
  if (layer === 'front') {
    return (
      <FrameCanvas>
        <circle cx="60" cy="60" r="43.8" fill="none" stroke="var(--st-a)" strokeWidth="3" />
        <path
          d={arc(43.8, 290, 340)}
          fill="none"
          stroke={lighten('--st-a', 65)}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </FrameCanvas>
    )
  }

  return (
    <FrameCanvas>
      {STACK.map(({ tone, outline, shine, suckers, delay }) => (
        <g key={delay} className={styles.arm} style={{ animationDelay: delay }}>
          <path d={outline} fill={`var(${tone})`} stroke={EDGE} strokeWidth="1.1" strokeLinejoin="round" />
          <path
            d={shine}
            fill="none"
            stroke={lighten(tone, 45)}
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.8"
          />
          {suckers.map(({ x, y, radius }) => (
            <circle
              key={`${x} ${y}`}
              cx={x}
              cy={y}
              r={radius}
              fill={lighten('--st-b', 55)}
              stroke={EDGE}
              strokeWidth="0.6"
            />
          ))}
        </g>
      ))}
      <circle cx="60" cy="60" r="46.6" fill={EDGE} />
    </FrameCanvas>
  )
}
