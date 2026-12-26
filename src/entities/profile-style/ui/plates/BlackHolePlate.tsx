import { useId } from 'react'
import { range } from '../../lib/geometry'
import type { GradientStops } from '../../lib/sceneColors'
import { TURN, tenths } from '../../lib/sceneShapes'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import { SceneOrbitThreads } from './SceneOrbitThreads'
import { SceneStops } from './SceneStops'
import type { PlateArtProps } from './types'

const THREAD_TONES = [
  lighten('--st-b', 82),
  lighten('--st-b', 45),
  'var(--st-b)',
  'var(--st-a)',
  'var(--st-d)',
  deepen('--st-a', 40)
]

const GLOW: GradientStops = [
  ['var(--st-a)', 0.2, 0.95],
  ['var(--st-c)', 0.5, 0.42],
  ['var(--st-c)', 1, 0]
]

const RING: GradientStops = [
  [lighten('--st-b', 88), 0],
  [lighten('--st-b', 40), 0.35],
  ['var(--st-a)', 0.72],
  ['var(--st-d)', 1]
]

const FLARE: GradientStops = [
  [lighten('--st-b', 90), 0, 0],
  [lighten('--st-b', 92), 0.32, 0.95],
  [lighten('--st-b', 80), 0.6, 0.7],
  [lighten('--st-b', 70), 0.95, 0]
]

const buildHole = (seed: string, width: number) => {
  const random = seededRandom(`black-hole:${seed}`)
  const reach = width * 0.4 + 60
  const side = random() > 0.5 ? 1 : -1
  const tilt = tenths(side * (width > 500 ? 7 : 11 + random() * 4))

  const threads = range(46).map((index) => {
    const place = index / 45
    const radius = 92 + (reach - 92) * place ** 1.35
    const length = radius * 2
    return {
      radius,
      tone: THREAD_TONES[Math.min(5, Math.floor(place * 4.6 + random() * 1.4))],
      thickness: tenths(1.2 + random() * 3.2),
      opacity: tenths(0.45 + random() * 0.55),
      dashes: range(6)
        .map((dash) => tenths(length * (dash % 2 ? 0.02 + random() * 0.1 : 0.12 + random() * 0.5)))
        .join(' ')
    }
  })

  const stars = range(Math.round(width / 5)).map(() => ({
    x: tenths(random() * width),
    y: tenths(random() * 240),
    radius: tenths(0.4 + random() ** 5 * 1.5),
    opacity: tenths(0.3 + random() * 0.7)
  }))

  const trails = range(30).map((index) => {
    const from = (index / 30) * TURN + random() * 0.3
    const to = from + (0.06 + random() * 0.22)
    const radius = 124 + random() * 66
    const at = (angle: number) => `${tenths(radius * Math.cos(angle))} ${tenths(radius * Math.sin(angle))}`
    return {
      d: `M${at(from)}A${tenths(radius)} ${tenths(radius)} 0 0 1 ${at(to)}`,
      opacity: tenths(0.3 + random() * 0.5)
    }
  })

  const rings = range(11).map((index) => ({
    radius: tenths(83 + index * 2.7),
    thickness: tenths(0.9 + random() * 2.2),
    opacity: tenths(1 - index * 0.06),
    dashes: range(6)
      .map((dash) => tenths(dash % 2 ? 4 + random() * index * 7 : 60 + random() * 190))
      .join(' '),
    turn: tenths(random() * 360)
  }))

  const flare = tenths(reach * 0.62)
  const flarePath = `M${-flare} 0A${flare} ${tenths(reach * 0.09)} 0 0 0 ${flare} 0A${flare} ${tenths(reach * 0.055)} 0 0 1 ${-flare} 0Z`

  return { reach, tilt, threads, stars, trails, rings, flarePath }
}

export function BlackHolePlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const { reach, tilt, threads, stars, trails, rings, flarePath } = buildHole(seed, width)

  return (
    <PlateCanvas width={width}>
      <defs>
        <radialGradient id={`${id}g`}>
          <SceneStops stops={GLOW} />
        </radialGradient>
        <linearGradient id={`${id}r`} x2="1" y2="0">
          <SceneStops stops={RING} />
        </linearGradient>
        <linearGradient id={`${id}h`} x2="1" y2="0">
          <SceneStops stops={FLARE} />
        </linearGradient>
        <filter id={`${id}f`} x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>
      <rect width={width} height="240" fill={deepen('--st-c', 90)} />
      <g fill="white">
        {stars.map(({ x, y, radius, opacity }, index) => (
          <circle key={index} cx={x} cy={y} r={radius} opacity={opacity} />
        ))}
      </g>
      <g transform={`translate(${tenths(width / 2)} 112) rotate(${tilt})`} fill="none">
        <ellipse rx={tenths(reach * 1.15)} ry="150" fill={`url(#${id}g)`} />
        {trails.map(({ d, opacity }, index) => (
          <path
            key={index}
            d={d}
            stroke={index % 3 ? 'white' : lighten('--st-b', 50)}
            strokeWidth="1"
            opacity={opacity}
          />
        ))}
        <ellipse rx={tenths(reach * 0.8)} ry="17" fill="var(--st-a)" filter={`url(#${id}f)`} />
        <circle r="93" stroke={`url(#${id}r)`} strokeWidth="26" filter={`url(#${id}f)`} />
        <SceneOrbitThreads threads={threads} side="far" />
        <circle r="82" fill="black" />
        {rings.map(({ radius, thickness, opacity, dashes, turn }) => (
          <circle
            key={radius}
            r={radius}
            stroke={`url(#${id}r)`}
            strokeWidth={thickness}
            opacity={opacity}
            strokeDasharray={dashes}
            transform={`rotate(${turn})`}
          />
        ))}
        <circle r="82.5" stroke={lighten('--st-b', 92)} strokeWidth="1.8" />
        <SceneOrbitThreads threads={threads} side="near" />
        <path d={flarePath} fill={`url(#${id}h)`} />
      </g>
    </PlateCanvas>
  )
}
