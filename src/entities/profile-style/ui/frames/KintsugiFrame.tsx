import { useId, type CSSProperties } from 'react'
import { rounded } from '../../lib/contour'
import { CERAMIC_SHARDS } from '../../lib/contourShards'
import { arc } from '../../lib/geometry'
import { deepen, lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import styles from './KintsugiFrame.module.css'
import type { LayeredFrameProps } from './types'

const GLAZE = [
  [70, deepen('--st-c', 62)],
  [77, deepen('--st-c', 25)],
  [79, lighten('--st-a', 80)],
  [80.2, lighten('--st-a', 80)],
  [81, deepen('--st-c', 10)],
  [88, 'var(--st-a)'],
  [91, lighten('--st-a', 85)],
  [94.5, lighten('--st-a', 85)],
  [95.3, 'var(--st-a)'],
  [98, 'var(--st-c)'],
  [100, deepen('--st-c', 50)]
] as const

export function KintsugiFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'front') return null

  return (
    <FrameCanvas>
      <radialGradient id={`${id}glaze`} gradientUnits="userSpaceOnUse" cx="60" cy="60" r="61.5">
        {GLAZE.map(([offset, tone]) => (
          <stop key={offset} offset={`${offset}%`} stopColor={tone} />
        ))}
      </radialGradient>
      <linearGradient
        id={`${id}gold`}
        gradientUnits="userSpaceOnUse"
        x1="10"
        y1="0"
        x2="42"
        y2="52"
        spreadMethod="reflect"
      >
        <stop stopColor={lighten('--st-b', 92)} />
        <stop offset=".35" stopColor={lighten('--st-b', 60)} />
        <stop offset=".7" stopColor={lighten('--st-b', 25)} />
        <stop offset="1" stopColor={lighten('--st-b', 75)} />
      </linearGradient>
      <circle
        cx="60"
        cy="60"
        r="62"
        fill={`url(#${id}gold)`}
        stroke={deepen('--st-b', 65)}
        strokeWidth=".8"
        className={styles.gold}
      />
      {CERAMIC_SHARDS.map(({ index, x, y, dx, dy, outline, lost, loose, tint }) =>
        lost ? (
          <path key={index} d={outline} fill={`url(#${id}gold)`} stroke={deepen('--st-b', 30)} strokeWidth=".35" />
        ) : (
          <g
            key={index}
            className={styles.shard}
            style={
              {
                '--push-x': `${rounded(dx * 0.16)}px`,
                '--push-y': `${rounded(dy * 0.16)}px`,
                '--spin': `${index % 2 ? 24 : -20}deg`,
                animationDelay: `${((index * 5) % 7) * 22}ms`
              } as CSSProperties
            }
          >
            <g
              transform={
                loose ? `translate(${rounded(dx * 0.17)} ${rounded(dy * 0.17)}) rotate(14 ${x} ${y})` : undefined
              }
            >
              <path
                d={outline}
                fill={`url(#${id}glaze)`}
                stroke={deepen('--st-c', 70)}
                strokeWidth=".5"
                strokeLinejoin="round"
              />
              <path d={outline} fill={index % 3 ? 'black' : 'white'} opacity={tint} />
            </g>
          </g>
        )
      )}
      <g fill="none" stroke="white" strokeLinecap="round" className={styles.shine}>
        <path d={arc(57.4, 296, 338)} strokeWidth="2.4" opacity=".85" />
        <path d={arc(57.4, 343, 348)} strokeWidth="2.4" opacity=".85" />
        <path d={arc(57.8, 128, 158)} strokeWidth="1.2" opacity=".5" />
      </g>
      <circle cx="60" cy="60" r="43.4" fill="none" stroke={lighten('--st-b', 60)} strokeWidth="1.2" />
    </FrameCanvas>
  )
}
