import { arc, lerp, range, type Point } from '../../lib/geometry'
import { fixed } from '../../lib/ribbonPath'
import { deepen, lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import type { LayeredFrameProps } from './types'
import styles from './WingsFrame.module.css'

interface FeatherRow {
  from: number
  count: number
  size: number
  width: number
  tone: (index: number) => string
}

const SHOULDER: Point = [30, 86]

const OUTLINE: readonly Point[] = [
  [13, -10],
  [2, -14],
  [-9, -5],
  [-15, 10],
  [-17, 27],
  [-17, 44],
  [-14.5, 60],
  [-10, 74],
  [-3, 87],
  [6, 98]
]

const LAST = OUTLINE.length - 1

const ROWS: readonly FeatherRow[] = [
  {
    from: 0,
    count: 11,
    size: 1,
    width: 13,
    tone: (index) => `color-mix(in oklab, var(--st-c), var(--st-a) ${index * 9}%)`
  },
  {
    from: 0.4,
    count: 10,
    size: 0.81,
    width: 11.5,
    tone: (index) => `color-mix(in oklab, var(--st-a), var(--st-b) ${index * 10}%)`
  },
  { from: 0.8, count: 8, size: 0.64, width: 10, tone: (index) => lighten('--st-b', 40 + index * 5) }
]

const vanePath = (length: number, half: number) =>
  `M0 ${fixed(-half * 0.5, 2)}Q${fixed(-length * 0.55)} ${fixed(-half * 1.5)} ${fixed(-length * 0.86)} ${fixed(-half * 1.1)}Q${fixed(-length * 0.99)} ${fixed(-half * 0.7)} ${fixed(-length)} ${fixed(half * 0.5)}Q${fixed(-length * 0.86)} ${fixed(half * 1.2)} ${fixed(-length * 0.6)} ${fixed(half * 0.95)}L0 ${fixed(half * 0.5, 2)}Z`

const quillPath = (length: number, half: number) =>
  `M${fixed(-length * 0.4)} 0Q${fixed(-length * 0.7)} ${fixed(-half * 0.35)} ${fixed(-length * 0.95)} ${fixed(half * 0.2)}`

const FEATHERS = ROWS.flatMap(({ from, count, size, width, tone }) =>
  range(count).map((index) => {
    const position = LAST - from - (index * (LAST - from * 1.6)) / (count - 1)
    const step = Math.floor(position)
    const [x, y] = lerp(OUTLINE[step], OUTLINE[Math.min(LAST, step + 1)], position % 1)
    const [reachX, reachY] = [SHOULDER[0] - x, SHOULDER[1] - y]
    const length = Math.hypot(reachY, reachX) * size
    const half = (width * (0.72 + 0.28 * (1 - position / LAST))) / 2
    return {
      key: `${from}-${index}`,
      turn: fixed((Math.atan2(reachY, reachX) * 180) / Math.PI),
      vane: vanePath(length, half),
      quill: quillPath(length, half),
      tone: tone(index)
    }
  })
)

export function WingsFrame({ layer }: LayeredFrameProps) {
  if (layer === 'front') {
    return (
      <FrameCanvas>
        <circle cx="60" cy="60" r="43.6" fill="none" stroke={lighten('--st-b', 35)} strokeWidth="2.8" />
        <path d={arc(43.6, 295, 340)} fill="none" stroke="white" strokeWidth="1.2" strokeLinecap="round" />
      </FrameCanvas>
    )
  }

  const wing = (
    <g className={styles.wing}>
      {FEATHERS.map(({ key, turn, vane, quill, tone }) => (
        <g key={key} transform={`translate(${SHOULDER.join(' ')}) rotate(${turn})`} strokeWidth="0.7">
          <path d={vane} fill={tone} stroke={deepen('--st-c', 62)} strokeLinejoin="round" />
          <path d={quill} fill="none" stroke="white" opacity="0.5" />
        </g>
      ))}
    </g>
  )

  return (
    <FrameCanvas>
      {wing}
      <g transform="translate(120 0) scale(-1 1)">{wing}</g>
      <circle cx="60" cy="60" r="45.4" fill={deepen('--st-c', 60)} />
    </FrameCanvas>
  )
}
