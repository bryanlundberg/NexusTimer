import { useId } from 'react'
import { range } from '../../lib/geometry'
import { toTenth } from '../../lib/platePaths'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten, type AccentVar } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

interface GasCloud {
  tone: AccentVar
  frequency: number
  gain: number
  cut: number
  opacity: number
}

const GAS: readonly GasCloud[] = [
  { tone: '--st-c', frequency: 0.006, gain: 3.4, cut: -1.3, opacity: 0.8 },
  { tone: '--st-a', frequency: 0.009, gain: 4.6, cut: -2.15, opacity: 0.95 },
  { tone: '--st-b', frequency: 0.013, gain: 6, cut: -3.3, opacity: 0.95 }
]
const CORE_TONES: readonly AccentVar[] = ['--st-a', '--st-b']

const sparkle = (reach: number) =>
  `M0 ${-reach}Q.6 -.6 ${reach} 0Q.6 .6 0 ${reach}Q-.6 .6 ${-reach} 0Q-.6 -.6 0 ${-reach}Z`

const buildSky = (seed: string, width: number) => {
  const random = seededRandom(`nebula:${seed}`)
  const noise = Math.floor(random() * 90)
  const cores = range(Math.max(2, Math.round(width / 210))).map((index, _, all) => {
    const x = toTenth(((index + 0.15 + random() * 0.6) / all.length) * width)
    const y = toTenth(55 + random() * 60)
    const size = 55 + random() * 45
    return {
      x,
      y,
      tone: CORE_TONES[index % 2],
      radiusX: toTenth(size * 1.3),
      radiusY: toTenth(size),
      star: sparkle(Math.round(size * 24) / 100)
    }
  })
  const stars = range(Math.round(width / 4)).map(() => ({
    x: toTenth(random() * width),
    y: toTenth(random() * 240),
    radius: toTenth(0.3 + random() ** 5 * 1.6),
    opacity: toTenth(0.3 + random() * 0.7)
  }))
  return { noise, cores, stars }
}

export function NebulaPlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const { noise, cores, stars } = buildSky(seed, width)

  return (
    <PlateCanvas width={width}>
      <defs>
        {GAS.map(({ tone, frequency, gain, cut }, index) => (
          <filter
            key={tone}
            id={`${id}gas${tone}`}
            x="0"
            y="0"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency={`${frequency} ${(frequency * 1.5).toFixed(4)}`}
              numOctaves="6"
              seed={noise + index * 7}
            />
            <feColorMatrix values={`0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 ${gain} 0 0 0 ${cut}`} result="noise" />
            <feComposite in="SourceGraphic" in2="noise" operator="in" />
          </filter>
        ))}
        {CORE_TONES.map((tone) => (
          <radialGradient key={tone} id={`${id}core${tone}`}>
            <stop stopColor="white" />
            <stop offset=".12" stopColor={lighten(tone, 60)} stopOpacity=".85" />
            <stop offset=".45" stopColor={`var(${tone})`} stopOpacity=".35" />
            <stop offset="1" stopColor={`var(${tone})`} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <rect width={width} height="240" fill={deepen('--st-c', 86)} />
      <g style={{ isolation: 'isolate' }}>
        {GAS.map(({ tone, opacity }) => (
          <rect
            key={tone}
            width={width}
            height="240"
            fill={`var(${tone})`}
            opacity={opacity}
            filter={`url(#${id}gas${tone})`}
            style={{ mixBlendMode: 'screen' }}
          />
        ))}
        {cores.map(({ x, y, tone, radiusX, radiusY }) => (
          <ellipse
            key={x}
            cx={x}
            cy={y}
            rx={radiusX}
            ry={radiusY}
            fill={`url(#${id}core${tone})`}
            style={{ mixBlendMode: 'screen' }}
          />
        ))}
      </g>
      <g fill="white">
        {stars.map(({ x, y, radius, opacity }, index) => (
          <circle key={index} cx={x} cy={y} r={radius} opacity={opacity} />
        ))}
        {cores.map(({ x, y, star }) => (
          <path key={x} transform={`translate(${x} ${y})`} d={star} />
        ))}
      </g>
    </PlateCanvas>
  )
}
