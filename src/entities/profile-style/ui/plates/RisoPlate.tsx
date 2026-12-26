import { useId } from 'react'
import { range } from '../../lib/geometry'
import { tenths } from '../../lib/sceneShapes'
import { seededRandom } from '../../lib/seeded-random'
import { lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const INKS = ['--st-b', '--st-a', '--st-c'] as const
const ROWS = [52, 150, 92]

type Scale = (factor: number) => number

const SHAPES: readonly ((size: Scale) => string)[] = [
  (size) => `M${size(-1)} 0A${size(1)} ${size(1)} 0 1 1 ${size(1)} 0A${size(1)} ${size(1)} 0 1 1 ${size(-1)} 0Z`,
  (size) => `M${size(-1.3)} 0A${size(1.3)} ${size(1.3)} 0 0 1 ${size(1.3)} 0Z`,
  (size) => `M${size(-1)} ${size(1)}V${size(-1)}L${size(1)} ${size(1)}Z`,
  (size) =>
    range(5)
      .map((bar) => `M${size(-1.1)} ${size((bar - 2.5) * 0.4)}h${size(2.2)}v${size(0.21)}h${size(-2.2)}Z`)
      .join(''),
  (size) =>
    `M${size(-1.2)} 0A${size(1.2)} ${size(1.2)} 0 0 1 ${size(1.2)} 0H${size(0.62)}A${size(0.62)} ${size(0.62)} 0 0 0 ${size(-0.62)} 0Z`
]

const buildPrint = (seed: string, width: number) => {
  const random = seededRandom(`riso:${seed}`)
  const slots = Math.round(width / 52)
  const first = Math.floor(random() * 5)
  const shapes = range(slots).map((index) => {
    const radius = 44 + random() * 34
    return {
      d: SHAPES[(first + index * 3) % 5]((factor) => tenths(radius * factor)),
      ink: index % 3,
      x: tenths(((index + 0.2 + random() * 0.6) / slots) * width),
      y: tenths(ROWS[index % 3] + (random() - 0.5) * 36),
      turn: Math.floor(random() * 8) * 45
    }
  })
  return { shapes, grain: Math.floor(random() * 90) }
}

export function RisoPlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const { shapes, grain } = buildPrint(seed, width)

  return (
    <PlateCanvas width={width}>
      <defs>
        <filter
          id={id}
          x="0"
          y="0"
          width="100%"
          height="100%"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed={grain} result="n" />
          <feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3 0 0 0 -1" result="a" />
          <feComposite in="SourceAlpha" in2="a" operator="arithmetic" k2="7" k3="-5.5" result="m" />
          <feFlood floodColor="white" result="w" />
          <feComposite in="SourceGraphic" in2="m" operator="in" result="c" />
          <feComponentTransfer in="c">
            <feFuncA type="linear" slope="3" />
          </feComponentTransfer>
        </filter>
        {INKS.map((ink) => (
          <linearGradient key={ink} id={`${id}${ink}`} x2="1" y2="1">
            <stop stopColor={`var(${ink})`} />
            <stop offset=".45" stopColor={`var(${ink})`} stopOpacity=".85" />
            <stop offset="1" stopColor={`var(${ink})`} stopOpacity=".1" />
          </linearGradient>
        ))}
      </defs>
      <rect width={width} height="240" fill={lighten('--st-b', 80)} />
      {INKS.map((ink, layer) => (
        <g key={ink} filter={`url(#${id})`} style={{ mixBlendMode: 'multiply' }}>
          {shapes
            .filter((shape) => shape.ink === layer)
            .map(({ d, x, y, turn }) => (
              <path key={x} d={d} transform={`translate(${x} ${y}) rotate(${turn})`} fill={`url(#${id}${ink})`} />
            ))}
        </g>
      ))}
    </PlateCanvas>
  )
}
