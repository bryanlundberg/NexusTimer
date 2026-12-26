import { useId } from 'react'
import { linePath, rounded } from '../../lib/contour'
import { polar, range, type Point } from '../../lib/geometry'
import { deepen, lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import styles from './MoebiusFrame.module.css'
import type { LayeredFrameProps } from './types'

const LOBES = [
  ['--st-a', 0.34],
  ['--st-b', 0.42],
  ['--st-a', 0.6],
  ['--st-c', 0.4],
  ['--st-b', 0.62]
] as const

const onRibbon = (lobe: number, progress: number, across: number): Point => {
  const turns = lobe + progress - 0.5
  return polar(53 + across * 11.5 * Math.cos(turns * Math.PI), turns * 72)
}
const edge = (lobe: number, across: number) => range(23).map((step) => onRibbon(lobe, step / 22, across))
const band = (lobe: number, from: number, to: number) =>
  `${linePath([...edge(lobe, from), ...edge(lobe, to).reverse()])}Z`

const RIBBON = LOBES.map(([tone, glint], lobe) => ({
  lobe,
  tone,
  glint,
  start: onRibbon(lobe, 0, 0).map((value) => rounded(value)),
  end: onRibbon(lobe, 1, 0).map((value) => rounded(value)),
  face: band(lobe, -1, 1),
  borders: [band(lobe, -1, -0.8), band(lobe, 1, 0.8)],
  stitches: [linePath(edge(lobe, -0.62)), linePath(edge(lobe, 0.62))]
}))

export function MoebiusFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'front') return null

  return (
    <FrameCanvas>
      <g className={styles.gyro}>
        {RIBBON.map(({ lobe, tone, glint, start, end, face, borders, stitches }) => (
          <g key={lobe}>
            <linearGradient
              id={`${id}${lobe}`}
              gradientUnits="userSpaceOnUse"
              x1={start[0]}
              y1={start[1]}
              x2={end[0]}
              y2={end[1]}
            >
              <stop stopColor={deepen(tone, 72)} />
              <stop offset={rounded(glint - 0.2)} stopColor={`var(${tone})`} />
              <stop offset={glint} stopColor={lighten(tone, 72)} />
              <stop offset={rounded(glint + 0.2)} stopColor={`var(${tone})`} />
              <stop offset="1" stopColor={deepen(tone, 66)} />
            </linearGradient>
            <path
              d={face}
              fill={`url(#${id}${lobe})`}
              stroke={deepen('--st-c', 82)}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {borders.map((d) => (
              <path key={d} d={d} fill={lighten(tone, 78)} />
            ))}
            {stitches.map((d) => (
              <path
                key={d}
                d={d}
                fill="none"
                stroke={lighten(tone, 60)}
                strokeWidth=".6"
                strokeDasharray="1.6 1.2"
                opacity=".8"
              />
            ))}
          </g>
        ))}
      </g>
      <circle cx="60" cy="60" r="43.6" fill={deepen('--st-c', 75)} />
    </FrameCanvas>
  )
}
