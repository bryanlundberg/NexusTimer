import { useId } from 'react'
import { range } from '../../lib/geometry'
import { toTenth } from '../../lib/platePaths'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten, type AccentVar } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const TONES: readonly AccentVar[] = ['--st-c', '--st-a', '--st-b']
const STEP = 6

const buildSky = (seed: string, width: number) => {
  const random = seededRandom(`aurora:${seed}`)
  const stars = range(Math.round(width / 9)).map(() => ({
    x: toTenth(random() * width),
    y: toTenth(random() * 170),
    radius: toTenth(0.4 + random() ** 3 * 1.3),
    opacity: toTenth(0.3 + random() * 0.7)
  }))
  const curtains = TONES.map((tone, layer) => {
    const phase = random() * 6
    const ripple = random() * 6
    const sway = random() * 6
    const rays = range(Math.ceil(width / STEP) + 2).map((step) => {
      const x = step * STEP - 6
      const foot = 112 + layer * 24 + 26 * Math.sin(x / 62 + phase) + 10 * Math.sin(x / 23 + ripple)
      const height = 92 + 34 * Math.sin(x / 41 + sway) + 22 * Math.sin(x / 9 + phase) * Math.sin(x / 31)
      return {
        x,
        y: toTenth(foot - height),
        height: toTenth(height),
        opacity: (0.55 + 0.4 * Math.sin(x / 7 + ripple) * Math.sin(x / 19 + sway)).toFixed(2)
      }
    })
    return { tone, rays }
  })
  return { stars, curtains }
}

export function AuroraPlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const { stars, curtains } = buildSky(seed, width)

  return (
    <PlateCanvas width={width}>
      <defs>
        <linearGradient id={`${id}sky`} x2="0" y2="1">
          <stop stopColor={deepen('--st-c', 86)} />
          <stop offset="1" stopColor={deepen('--st-a', 55)} />
        </linearGradient>
        {TONES.map((tone) => (
          <linearGradient key={tone} id={`${id}${tone}`} x2="0" y2="1">
            <stop stopColor={`var(${tone})`} stopOpacity="0" />
            <stop offset=".62" stopColor={`var(${tone})`} stopOpacity=".6" />
            <stop offset=".93" stopColor={lighten(tone, 45)} />
            <stop offset="1" stopColor={`var(${tone})`} stopOpacity="0" />
          </linearGradient>
        ))}
        <filter id={`${id}blur`} x="-5%" width="110%">
          <feGaussianBlur stdDeviation="2.6 1.2" />
        </filter>
      </defs>
      <rect width={width} height="240" fill={`url(#${id}sky)`} />
      <g fill="white">
        {stars.map(({ x, y, radius, opacity }, index) => (
          <circle key={index} cx={x} cy={y} r={radius} opacity={opacity} />
        ))}
      </g>
      <g filter={`url(#${id}blur)`}>
        {curtains.map(({ tone, rays }) => (
          <g key={tone} fill={`url(#${id}${tone})`}>
            {rays.map(({ x, y, height, opacity }) => (
              <rect key={x} x={x} y={y} width={STEP + 0.6} height={height} opacity={opacity} />
            ))}
          </g>
        ))}
      </g>
    </PlateCanvas>
  )
}
