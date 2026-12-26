import { useId } from 'react'
import { range } from '../../lib/geometry'
import { tenths } from '../../lib/sceneShapes'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const INKS = [
  { tone: '--st-b', frequency: 0.011, push: 100 },
  { tone: '--st-a', frequency: 0.013, push: 115 },
  { tone: '--st-c', frequency: 0.012, push: 110 }
] as const

const buildBloom = (seed: string, width: number) => {
  const random = seededRandom(`ink-bloom:${seed}`)
  const noise = Math.floor(random() * 90)
  const count = Math.max(3, Math.round(width / 58))
  const plumes = range(count).map((index) => ({
    x: ((index + 0.2 + random() * 0.6) / count) * width,
    ink: (index + noise) % 3,
    reach: 55 + random() * 95,
    lean: (random() - 0.5) * 60
  }))
  const drops = INKS.map((_, ink) =>
    plumes
      .filter((plume) => plume.ink === ink)
      .flatMap(({ x, reach, lean }) =>
        range(9).map((step) => {
          const fall = step / 8
          const radius = 16 + fall * 30 + random() * 12
          return {
            x: tenths(x + lean * fall * fall + (random() - 0.5) * 40 * fall),
            y: tenths(-10 + reach * fall * 1.1),
            radius: tenths(radius)
          }
        })
      )
  )
  return { noise, drops }
}

export function InkBloomPlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const { noise, drops } = buildBloom(seed, width)

  return (
    <PlateCanvas width={width}>
      <defs>
        {INKS.map(({ tone, frequency, push }, ink) => (
          <filter
            key={tone}
            id={`${id}${ink}`}
            x="-10%"
            y="-20%"
            width="120%"
            height="140%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency={frequency}
              numOctaves="4"
              seed={noise + ink * 9}
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale={push}
              xChannelSelector="R"
              yChannelSelector="G"
              result="d"
            />
            <feDisplacementMap in="d" in2="n" scale={push * 0.7} xChannelSelector="B" yChannelSelector="R" />
            <feGaussianBlur stdDeviation=".7" />
          </filter>
        ))}
        {INKS.map(({ tone }, ink) => (
          <radialGradient key={tone} id={`${id}g${ink}`}>
            <stop stopColor={deepen(tone, 35)} />
            <stop offset=".5" stopColor={`var(${tone})`} stopOpacity=".75" />
            <stop offset=".82" stopColor={`var(${tone})`} stopOpacity=".3" />
            <stop offset=".92" stopColor={deepen(tone, 10)} stopOpacity=".5" />
            <stop offset="1" stopColor={`var(${tone})`} stopOpacity="0" />
          </radialGradient>
        ))}
        <linearGradient id={`${id}w`} x2="0" y2="1">
          <stop stopColor={lighten('--st-b', 88)} />
          <stop offset="1" stopColor={lighten('--st-a', 62)} />
        </linearGradient>
      </defs>
      <rect width={width} height="240" fill={`url(#${id}w)`} />
      {INKS.map(({ tone }, ink) => (
        <g key={tone} filter={`url(#${id}${ink})`} fill={`url(#${id}g${ink})`}>
          {drops[ink].map(({ x, y, radius }, index) => (
            <circle key={index} cx={x} cy={y} r={radius} />
          ))}
        </g>
      ))}
    </PlateCanvas>
  )
}
