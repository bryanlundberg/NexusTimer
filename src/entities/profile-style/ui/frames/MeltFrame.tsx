import { useId } from 'react'
import { arc } from '../../lib/geometry'
import { fixed } from '../../lib/ribbonPath'
import { lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import styles from './MeltFrame.module.css'
import type { LayeredFrameProps } from './types'

type Drip = readonly [x: number, end: number, width: number]

const HANGING: readonly Drip[] = [
  [17, 104, 2.7],
  [25.5, 98, 2],
  [34, 117, 3.3],
  [43.5, 112, 2.3],
  [52.5, 122, 3.5],
  [62, 114.5, 2.3],
  [71, 120, 3.1],
  [80, 110.5, 2.2],
  [88.5, 116, 3.3],
  [97, 99, 2],
  [104, 102, 2.6]
]

const OVER_FACE: readonly Drip[] = [
  [31, 37, 2.2],
  [40, 35, 3],
  [50, 26, 2],
  [59, 30, 3],
  [68.5, 25.5, 2],
  [78, 32, 2.8],
  [87.5, 34.5, 2.2]
]

const dripPath = ([x, end, width]: Drip, radius: number, side: 1 | -1) => {
  const edgeY = (atX: number) => 60 + side * Math.sqrt(Math.max(0, radius * radius - (atX - 60) ** 2))
  const root = (shift: number) => `${fixed(x + shift)} ${fixed(edgeY(x + shift) - (side > 0 ? 1.5 : 1))}`
  const top = edgeY(x)
  const bulb = width * 1.06
  const bulbY = end - bulb
  const neckY = fixed(top + (bulbY - top) * 0.55)
  const left = `Q${fixed(x - width * 0.9)} ${fixed(top + 1)} ${fixed(x - width * 0.86)} ${neckY}L${fixed(x - bulb)} ${fixed(bulbY)}`
  const drop = `A${fixed(bulb)} ${fixed(bulb)} 0 0 0 ${fixed(x + bulb)} ${fixed(bulbY)}`
  const right = `L${fixed(x + width * 0.86)} ${neckY}Q${fixed(x + width * 0.9)} ${fixed(top + 1)} ${root(width * 2.3)}`
  return `M${root(-width * 2.3)}${left}${drop}${right}Z`
}

const shinePath = (x: number, y: number, length: number, width: number) =>
  `M${fixed(x - width * 0.35)} ${fixed(y)}v${fixed(length)}`

const BACK_DRIPS = HANGING.map((drip) => {
  const [x, end, width] = drip
  return { x, width, path: dripPath(drip, 50.5, 1), shine: shinePath(x, end - width * 3, width * 1.5, width) }
})

const FRONT_DRIPS = OVER_FACE.map((drip) => {
  const [x, end, width] = drip
  const shine = width > 2.5 ? shinePath(x, end - width * 2.4, width, width) : null
  return { x, width, path: dripPath(drip, 41.5, -1), shine }
})

export function MeltFrame({ layer }: LayeredFrameProps) {
  const id = useId()
  const fill = `url(#${id})`
  const front = layer === 'front'

  return (
    <FrameCanvas>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="36" y1="2" x2="76" y2="122">
        <stop stopColor={lighten('--st-b', 22)} />
        <stop offset="0.45" stopColor="var(--st-a)" />
        <stop offset="1" stopColor="var(--st-c)" />
      </linearGradient>
      {front ? (
        <path d={arc(43.4, 278, 442)} stroke={fill} fill="none" strokeLinecap="round" strokeWidth="4.6" />
      ) : (
        <circle cx="60" cy="60" r="51" fill={fill} />
      )}
      {(front ? FRONT_DRIPS : BACK_DRIPS).map(({ x, width, path, shine }) => (
        <g key={x} className={styles.drip}>
          <path d={path} fill={fill} />
          {shine && (
            <path d={shine} stroke="white" strokeWidth={fixed(width * 0.32)} strokeLinecap="round" opacity="0.7" />
          )}
        </g>
      ))}
      {front && (
        <g fill="none" stroke="white" strokeLinecap="round">
          <path d={arc(49, 296, 334)} strokeWidth="2.8" opacity="0.85" />
          <path d={arc(49, 343, 346)} strokeWidth="2.8" opacity="0.85" />
          <path d={arc(49.5, 60, 100)} strokeWidth="1.2" opacity="0.35" />
        </g>
      )}
    </FrameCanvas>
  )
}
