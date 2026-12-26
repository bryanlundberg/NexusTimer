import { useId } from 'react'
import { rounded } from '../../lib/contour'
import { INK } from '../../lib/contourInk'
import { arc, polar, range } from '../../lib/geometry'
import { deepen, lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import { JesterBell } from './JesterBell'
import styles from './JesterFrame.module.css'
import { JesterLobe } from './JesterLobe'
import { LinearFade } from './LinearFade'
import type { LayeredFrameProps } from './types'

const PEAK = 'M38 28C38 8 46 -10 62 -13C74 -15 84 -9 87 -1C80 -3 75 0 75 7C75 14 79 20 84 27Z'
const PLEAT = 'M0 -40C-6 -44 -8 -54 -5 -57.4C-2.6 -59.6 2.6 -59.6 5 -57.4C8 -54 6 -44 0 -40Z'
const BAND = arc(43.6, 291, 429)
const BAND_SHINE = arc(45.6, 291, 429)
const STUDS = range(9).map((index) => {
  const [x, y] = polar(43.2, 296 + index * 16)
  return { x: rounded(x), y: rounded(y), small: index % 2 === 1 }
})

export function JesterFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'front') {
    return (
      <FrameCanvas>
        <path d={BAND} fill="none" stroke={INK} strokeWidth="9.4" strokeLinecap="round" />
        <path d={BAND} fill="none" stroke="var(--st-b)" strokeWidth="7.2" strokeLinecap="round" />
        <path d={BAND_SHINE} fill="none" stroke="white" strokeWidth="1.2" strokeLinecap="round" opacity=".65" />
        {STUDS.map(({ x, y, small }) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r={small ? 1.3 : 2}
            fill={small ? lighten('--st-b', 70) : 'var(--st-d)'}
            stroke={INK}
            strokeWidth=".6"
          />
        ))}
      </FrameCanvas>
    )
  }

  return (
    <FrameCanvas>
      <LinearFade
        id={`${id}pleat`}
        from={[0, -41]}
        to={[0, -58]}
        stops={[
          [0, deepen('--st-c', 30)],
          [1, lighten('--st-b', 88)]
        ]}
      />
      <LinearFade
        id={`${id}underPleat`}
        from={[0, -41]}
        to={[0, -58]}
        stops={[
          [0, deepen('--st-c', 60)],
          [1, 'var(--st-a)']
        ]}
      />
      <g className={styles.ruff} stroke={INK} strokeWidth=".9" strokeLinejoin="round">
        {range(15).map((index) => (
          <path
            key={index}
            transform={`translate(60 60) rotate(${96 + index * 12})`}
            d={PLEAT}
            fill={`url(#${id}underPleat)`}
          />
        ))}
        {range(14).map((index) => (
          <g key={index} transform={`translate(60 60) rotate(${102 + index * 12})`}>
            <path d={PLEAT} fill={`url(#${id}pleat)`} />
            <path d="M0 -44V-53" strokeWidth=".7" opacity=".6" />
          </g>
        ))}
      </g>
      <JesterLobe tone="--st-a" />
      <g transform="translate(120 0) scale(-1 1)">
        <JesterLobe tone="--st-c" />
      </g>
      <g className={styles.peak} strokeLinejoin="round">
        <LinearFade
          id={`${id}peak`}
          from={[44, -10]}
          to={[80, 24]}
          stops={[
            [0, lighten('--st-d', 25)],
            [0.6, 'var(--st-d)'],
            [1, deepen('--st-d', 45)]
          ]}
        />
        <clipPath id={`${id}peakClip`}>
          <path d={PEAK} />
        </clipPath>
        <path d={PEAK} fill={`url(#${id}peak)`} />
        <g clipPath={`url(#${id}peakClip)`} fill="none">
          <path d="M50 32C50 12 54 0 66 -16M66 32C64 16 64 4 78 -14" stroke={lighten('--st-b', 55)} strokeWidth="4" />
          <path d="M84 30C74 22 71 10 78 -4" stroke={INK} strokeWidth="7" opacity=".3" />
        </g>
        <path d={PEAK} fill="none" stroke={INK} strokeWidth="1.3" />
        <JesterBell x={88} y={-2} turn={-12} />
      </g>
      <circle cx="60" cy="60" r="44.4" fill={INK} />
    </FrameCanvas>
  )
}
