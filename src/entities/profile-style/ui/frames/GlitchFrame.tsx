import { useId } from 'react'
import { range } from '../../lib/geometry'
import { fixed } from '../../lib/ribbonPath'
import { seededRandom } from '../../lib/seeded-random'
import { FrameCanvas } from './FrameCanvas'
import styles from './GlitchFrame.module.css'
import type { LayeredFrameProps } from './types'

const CHANNELS = [
  { stroke: 'var(--st-a)', shift: -2.6, width: 6.4 },
  { stroke: 'var(--st-c)', shift: 2.8, width: 6.4 },
  { stroke: 'var(--st-ink)', shift: 0, width: 3.4 }
] as const

const FRAGMENTS = [
  { x: 4, y: 31, width: 9, fill: 'var(--st-a)' },
  { x: 108, y: 47, width: 13, fill: 'var(--st-b)' },
  { x: -2, y: 82, width: 7, fill: 'var(--st-a)' },
  { x: 103, y: 92, width: 8, fill: 'var(--st-b)' },
  { x: 12, y: 16, width: 5, fill: 'var(--st-a)' }
] as const

const buildBands = () => {
  const random = seededRandom('glitch9')
  let nextY = -2
  return range(13).map((index) => {
    const y = nextY
    const height = 5 + random() * 9
    const shift = random() > 0.45 ? (random() - 0.5) * 17 : 0
    nextY += height
    return {
      y: fixed(y),
      height: fixed(height + 0.1),
      shift: fixed(shift),
      split: shift ? 1.5 : 1,
      delay: `${index * 23}ms`
    }
  })
}

const BANDS = buildBands()

export function GlitchFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'front') return null

  return (
    <FrameCanvas>
      {BANDS.map(({ y, height, shift, split, delay }) => (
        <g key={delay} transform={`translate(${shift} 0)`}>
          <clipPath id={`${id}${delay}`}>
            <rect x="-20" y={y} width="160" height={height} />
          </clipPath>
          <g className={styles.tear} style={{ animationDelay: delay }}>
            <g clipPath={`url(#${id}${delay})`} fill="none">
              {CHANNELS.map((channel) => (
                <circle
                  key={channel.stroke}
                  cx={fixed(60 + channel.shift * split)}
                  cy="60"
                  r="48.4"
                  stroke={channel.stroke}
                  strokeWidth={channel.width}
                />
              ))}
            </g>
          </g>
        </g>
      ))}
      {FRAGMENTS.map(({ x, y, width, fill }) => (
        <rect key={x} x={x} y={y} width={width} height="2.4" fill={fill} className={styles.tear} />
      ))}
    </FrameCanvas>
  )
}
