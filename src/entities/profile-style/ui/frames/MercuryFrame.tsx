import { useId, type CSSProperties } from 'react'
import { linePath, rounded } from '../../lib/contour'
import { chromeAxis } from '../../lib/contourChrome'
import { CENTER, polar, range } from '../../lib/geometry'
import { ChromeBall } from './ChromeBall'
import { ChromeStops } from './ChromeStops'
import { FrameCanvas } from './FrameCanvas'
import styles from './MercuryFrame.module.css'
import type { LayeredFrameProps } from './types'

const INNER_RADIUS = 41
const RING_STEPS = 16
const RING_POINTS = 100
const BULGES = [
  { at: 44, height: 11, spread: 15 },
  { at: 118, height: 5, spread: 24 },
  { at: 212, height: 10, spread: 19 },
  { at: 306, height: 13, spread: 14 },
  { at: 352, height: 4, spread: 26 }
]

const ringWidth = (degrees: number) =>
  BULGES.reduce(
    (width, { at, height, spread }) => {
      const distance = ((degrees - at + 540) % 360) - 180
      return width + height * Math.exp(-((distance / spread) ** 2))
    },
    8 + 1.2 * Math.sin((degrees * Math.PI) / 60)
  )

const RING = range(RING_STEPS).map((step) => {
  const slope = Math.cos(((step + 0.5) / RING_STEPS) * Math.PI)
  const edge = range(RING_POINTS).map((index) => {
    const degrees = (index / RING_POINTS) * 360
    const half = ringWidth(degrees) / 2
    return polar(INNER_RADIUS + half + half * slope, degrees)
  })
  return { step, axis: chromeAxis(slope, INNER_RADIUS + 5), d: `${linePath(edge, 1)}Z` }
})

const DROPS = [
  [75, 46, 7],
  [66, 70, 3],
  [66, 122, 5],
  [73, 221, 6],
  [63, 246, 3.2],
  [79, 304, 7.6],
  [70, 332, 3.4]
].map(([distance, degrees, radius]) => {
  const [x, y] = polar(distance, degrees)
  return {
    degrees,
    radius,
    x: rounded(x),
    y: rounded(y),
    pullX: rounded((CENTER - x) * 0.27),
    pullY: rounded((CENTER - y) * 0.27)
  }
})

export function MercuryFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'front') return null

  return (
    <FrameCanvas>
      <linearGradient id={id}>
        <ChromeStops />
      </linearGradient>
      <g className={styles.wobble}>
        {RING.map(({ step, axis, d }) => (
          <g key={step}>
            <linearGradient id={`${id}ring${step}`} href={`#${id}`} gradientUnits="userSpaceOnUse" {...axis} />
            <path d={d} fill={`url(#${id}ring${step})`} />
          </g>
        ))}
      </g>
      {DROPS.map(({ degrees, radius, x, y, pullX, pullY }, index) => (
        <g
          key={degrees}
          className={styles.drop}
          style={
            { '--pull-x': `${pullX}px`, '--pull-y': `${pullY}px`, animationDelay: `${index * 45}ms` } as CSSProperties
          }
        >
          <ChromeBall id={`${id}drop${index}-`} palette={id} x={x} y={y} radius={radius} />
        </g>
      ))}
    </FrameCanvas>
  )
}
