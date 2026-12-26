import { useId } from 'react'
import { range } from '../../lib/geometry'
import { tenths } from '../../lib/sceneShapes'
import { seededRandom } from '../../lib/seeded-random'
import { ACCENT_VARS, deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const FLUTE = 20

const buildDiscs = (seed: string, width: number) => {
  const random = seededRandom(`fluted-glass:${seed}`)
  const first = Math.floor(random() * 4)
  return range(Math.round(width / 58)).map((index) => ({
    x: tenths((((index * 0.618 + 0.1) % 1) * 1.1 - 0.05) * width),
    y: tenths(20 + random() * 170),
    radius: tenths(34 + random() * 46),
    tone: ACCENT_VARS[(index + first) % 4],
    turn: Math.round(random() * 360)
  }))
}

export function FlutedGlassPlate({ seed, width }: PlateArtProps) {
  const id = useId()

  return (
    <PlateCanvas width={width}>
      <defs>
        {ACCENT_VARS.map((tone) => (
          <linearGradient key={tone} id={`${id}${tone}`} x2="0" y2="1">
            <stop stopColor={lighten(tone, 45)} />
            <stop offset=".4" stopColor={`var(${tone})`} />
            <stop offset="1" stopColor={deepen(tone, 38)} />
          </linearGradient>
        ))}
        <linearGradient id={`${id}s`} x2="0" y2="1">
          <stop stopColor={deepen('--st-c', 45)} />
          <stop offset="1" stopColor={deepen('--st-a', 78)} />
        </linearGradient>
        <linearGradient id={`${id}r`}>
          <stop stopColor="white" stopOpacity=".5" />
          <stop offset=".12" stopColor="white" stopOpacity=".1" />
          <stop offset=".5" stopColor="white" stopOpacity="0" />
          <stop offset=".8" stopColor="black" stopOpacity=".12" />
          <stop offset="1" stopColor="black" stopOpacity=".55" />
        </linearGradient>
        <pattern id={`${id}p`} width={FLUTE} height="240" patternUnits="userSpaceOnUse">
          <rect width={FLUTE} height="240" fill={`url(#${id}r)`} />
        </pattern>
        <g id={id}>
          <rect x="-200" width={width + 400} height="240" fill={`url(#${id}s)`} />
          {buildDiscs(seed, width).map(({ x, y, radius, tone, turn }, index) => (
            <circle
              key={index}
              r={radius}
              transform={`translate(${x} ${y}) rotate(${turn})`}
              fill={`url(#${id}${tone})`}
            />
          ))}
        </g>
      </defs>
      {range(width / FLUTE).map((index) => (
        <svg
          key={index}
          x={index * FLUTE}
          width={FLUTE + 0.4}
          height="240"
          viewBox={`${tenths((index - 1.1) * FLUTE)} 0 ${FLUTE * 3.2} 240`}
          preserveAspectRatio="none"
        >
          <use href={`#${id}`} />
        </svg>
      ))}
      <rect width={width} height="240" fill={`url(#${id}p)`} />
    </PlateCanvas>
  )
}
