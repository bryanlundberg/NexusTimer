import { useId } from 'react'
import { polygon } from '../../lib/geometry'
import { deepen, lighten } from '../../lib/shades'
import styles from './DecoFrame.module.css'
import { DecoPanel } from './DecoPanel'
import { FrameCanvas } from './FrameCanvas'
import { MirroredPair } from './MirroredPair'
import type { LayeredFrameProps } from './types'

const EDGE = deepen('--st-c', 78)
const ENAMELS = [
  { name: 'dark', foot: deepen('--st-c', 68), top: 'var(--st-c)' },
  { name: 'light', foot: deepen('--st-a', 30), top: lighten('--st-a', 12) }
]
const PANELS = [
  { degrees: 70, reach: 59, enamel: 'dark' },
  { degrees: -70, reach: 59, enamel: 'dark' },
  { degrees: 52.5, reach: 62, enamel: 'light' },
  { degrees: -52.5, reach: 62, enamel: 'light' },
  { degrees: 35, reach: 65.5, enamel: 'dark' },
  { degrees: -35, reach: 65.5, enamel: 'dark' },
  { degrees: 17.5, reach: 69, enamel: 'light' },
  { degrees: -17.5, reach: 69, enamel: 'light' },
  { degrees: 0, reach: 73, enamel: 'dark' }
]
const STEPS = [3, 2, 1, 0].map((index) => {
  const x = -9 + index * 9.5
  const y = 73.5 + index * 7.4
  const bar = (inset: number) =>
    polygon([
      [60, y + inset],
      [x + 4 + inset, y + inset],
      [x + inset * 1.4, y + 3.3],
      [x + 4 + inset, y + 6.6 - inset],
      [60, y + 6.6 - inset]
    ])
  return {
    index,
    outline: bar(0),
    face: bar(1.1),
    line: `M${x + 7} ${y + 3.3}H60`,
    tone: index % 2 ? deepen('--st-c', 45) : 'var(--st-a)'
  }
})

export function DecoFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'front') return null

  const metal = `url(#${id}metal)`

  return (
    <FrameCanvas>
      <linearGradient id={`${id}metal`} gradientUnits="userSpaceOnUse" x1="20" y1="-10" x2="100" y2="120">
        <stop stopColor={lighten('--st-b', 75)} />
        <stop offset=".25" stopColor={lighten('--st-b', 15)} />
        <stop offset=".45" stopColor={lighten('--st-b', 80)} />
        <stop offset=".7" stopColor={deepen('--st-b', 20)} />
        <stop offset="1" stopColor={lighten('--st-b', 60)} />
      </linearGradient>
      {ENAMELS.map(({ name, foot, top }) => (
        <radialGradient key={name} id={`${id}${name}`} gradientUnits="userSpaceOnUse" cx="60" cy="60" r="70">
          <stop offset=".64" stopColor={foot} />
          <stop offset="1" stopColor={top} />
        </radialGradient>
      ))}
      <MirroredPair>
        {STEPS.map(({ index, outline, face, line, tone }) => (
          <g key={index} className={styles.step} style={{ animationDelay: `${index * 70}ms` }}>
            <path d={outline} fill={metal} stroke={EDGE} strokeWidth=".5" />
            <path d={face} fill={tone} />
            <path d={line} stroke={lighten('--st-b', 60)} strokeWidth=".9" />
          </g>
        ))}
      </MirroredPair>
      {PANELS.map(({ degrees, reach, enamel }) => (
        <DecoPanel key={degrees} degrees={degrees} reach={reach} metal={metal} enamel={`url(#${id}${enamel})`} />
      ))}
      <path d="M60 100L69 109L60 121L51 109Z" fill={metal} stroke={EDGE} strokeWidth=".5" />
      <path d="M60 103.5L66 109L60 117.5Z" fill={deepen('--st-c', 30)} />
      <path d="M60 103.5L54 109L60 117.5Z" fill="var(--st-a)" />
      <circle cx="60" cy="60" r="46" fill={metal} stroke={EDGE} strokeWidth=".6" />
      <circle cx="60" cy="60" r="43.6" fill={deepen('--st-c', 75)} />
    </FrameCanvas>
  )
}
