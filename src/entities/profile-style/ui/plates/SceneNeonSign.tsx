import { range } from '../../lib/geometry'
import type { NeonSign } from '../../lib/sceneNeon'
import { tenths } from '../../lib/sceneShapes'
import { deepen, lighten } from '../../lib/shades'

const GLYPHS = [
  'M2 5Q8 -1 14 5M8 4V9M3 13Q8 7 13 13',
  'M4 2V14M4 5Q14 3 12 9T4 12M9 14H14',
  'M2 3H12L5 9H14M11 9Q11 14 6 14',
  'M8 8m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M8 1V6M13 13L10 10',
  'M3 2Q3 9 8 9T13 2M8 9V14M4 14H12',
  'M13 3H6Q2 3 2 7T7 10H13M10 6V14'
]

interface SceneNeonSignProps {
  sign: NeonSign
  order: number
}

export function SceneNeonSign({ sign, order }: SceneNeonSignProps) {
  const { x, y, size, count, hue, isRound } = sign

  if (isRound)
    return (
      <g fill="none" transform={`translate(${tenths(x)} ${tenths(y + size)})`}>
        <circle
          r={tenths(size * 1.35)}
          fill={deepen('--st-c', 84)}
          stroke={lighten(hue, 30)}
          strokeWidth={tenths(size * 0.16)}
        />
        <circle r={tenths(size * 0.95)} stroke={lighten('--st-b', 60)} strokeWidth={tenths(size * 0.1)} />
        <path
          d={GLYPHS[order % 6]}
          transform={`scale(${tenths((size * 0.8) / 8)}) translate(-8 -8)`}
          stroke={lighten(hue, 70)}
          strokeWidth="1.8"
        />
      </g>
    )

  const isSolid = order % 3 === 0
  const rowHeight = size * 1.32

  return (
    <g transform={`translate(${tenths(x - size * 0.75)} ${tenths(y)})`}>
      <rect
        width={tenths(size * 1.5)}
        height={tenths(rowHeight * count + size * 0.5)}
        rx={tenths(size * 0.22)}
        fill={isSolid ? lighten(hue, 8) : deepen(hue, 78)}
        stroke={lighten(hue, isSolid ? 70 : 26)}
        strokeWidth={tenths(Math.max(0.8, size * 0.13))}
      />
      <g
        fill="none"
        stroke={isSolid ? deepen('--st-c', 86) : lighten(hue, 72)}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {range(count).map((row) => (
          <path
            key={row}
            d={GLYPHS[(order * 2 + row * 5) % 6]}
            transform={`translate(${tenths(size * 0.25)} ${tenths(size * 0.3 + row * rowHeight)}) scale(${(size / 16).toFixed(2)})`}
          />
        ))}
      </g>
    </g>
  )
}
