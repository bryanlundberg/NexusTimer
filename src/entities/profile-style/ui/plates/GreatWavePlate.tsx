import { useId } from 'react'
import { blend, type GradientStops } from '../../lib/sceneColors'
import { openPath, tenths } from '../../lib/sceneShapes'
import { buildSea, swell } from '../../lib/sceneWave'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import { SceneBreaker } from './SceneBreaker'
import { SceneStops } from './SceneStops'
import type { PlateArtProps } from './types'

const SKY: GradientStops = [
  [blend('--st-d', '--st-a', 25), 0],
  [lighten('--st-d', 45), 0.42],
  [lighten('--st-b', 72), 0.8]
]

const FAR_SWELLS = [
  { y: 158, height: 26, fill: deepen('--st-a', 22) },
  { y: 182, height: 32, fill: deepen('--st-c', 40) }
]

export function GreatWavePlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const isWide = width > 500
  const sun = isWide ? { x: tenths(width * 0.59), y: 84, radius: 58 } : { x: 326, y: 62, radius: 46 }
  const { breaker, isMirrored, clouds } = buildSea(seed, width)

  return (
    <PlateCanvas width={width}>
      <defs>
        <linearGradient id={`${id}s`} x2="0" y2="1">
          <SceneStops stops={SKY} />
        </linearGradient>
        <linearGradient id={`${id}w`} gradientUnits="userSpaceOnUse" x1="-60" y1="0" x2="110" y2="250">
          <stop stopColor={deepen('--st-c', 34)} />
          <stop offset="1" stopColor={deepen('--st-c', 70)} />
        </linearGradient>
        <SceneBreaker id={id} fill={`url(#${id}w)`} breaker={breaker} />
      </defs>
      <g transform={isMirrored ? `translate(${width} 0) scale(-1 1)` : undefined}>
        <rect width={width} height="240" fill={`url(#${id}s)`} />
        <circle cx={sun.x} cy={sun.y} r={sun.radius} fill={lighten('--st-b', 88)} />
        {clouds.map((d) => (
          <path key={d} d={d} stroke="white" strokeWidth="3.4" strokeLinecap="round" opacity=".6" />
        ))}
        {isWide && <use href={`#${id}`} transform={`translate(${width - 206} 62) scale(.66)`} />}
        {FAR_SWELLS.map(({ y, height, fill }, order) => (
          <g key={y}>
            <path
              d={`${openPath(swell(width, y, height, order))}V260H-20Z`}
              fill={fill}
              stroke="white"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d={openPath(swell(width, y + 11, height, order))}
              stroke={lighten('--st-a', 40)}
              strokeWidth="2.2"
              fill="none"
            />
          </g>
        ))}
        <use href={`#${id}`} transform={isWide ? 'translate(250 0) scale(1.06)' : 'translate(104 0) scale(1)'} />
        <path
          d={`${openPath(swell(width, 216, 30, 2))}V260H-20Z`}
          fill={deepen('--st-c', 62)}
          stroke="white"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path d={openPath(swell(width, 228, 30, 2))} stroke="var(--st-a)" strokeWidth="3" fill="none" />
      </g>
    </PlateCanvas>
  )
}
