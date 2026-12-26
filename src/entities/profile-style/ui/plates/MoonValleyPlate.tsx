import { useId } from 'react'
import { blend, type GradientStops } from '../../lib/sceneColors'
import { tenths } from '../../lib/sceneShapes'
import { buildValley } from '../../lib/sceneValley'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import { ScenePillar } from './ScenePillar'
import { SceneStops } from './SceneStops'
import type { PlateArtProps } from './types'

const SKY: GradientStops = [
  [deepen('--st-c', 52), 0],
  ['var(--st-a)', 0.42],
  [lighten('--st-b', 28), 0.72]
]

const HALO: GradientStops = [
  [lighten('--st-b', 60), 0.45, 0.9],
  [lighten('--st-b', 20), 0.62, 0.42],
  ['var(--st-b)', 1, 0]
]

const MOON: GradientStops = [
  [lighten('--st-b', 94), 0],
  [lighten('--st-b', 76), 0.55],
  [lighten('--st-b', 40), 1]
]

const FAR_ROCK = blend('--st-a', '--st-b', 30)

const LAYERS = [
  {
    rock: FAR_ROCK,
    haze: lighten('--st-b', 30),
    hazeEnd: 214,
    rim: lighten('--st-b', 50),
    crack: deepen('--st-c', 60),
    crackWidth: 0.8,
    trees: FAR_ROCK,
    mist: lighten('--st-b', 62),
    mistOpacity: 0.62
  },
  {
    rock: deepen('--st-a', 40),
    haze: blend('--st-a', '--st-b', 55),
    hazeEnd: 224,
    rim: lighten('--st-b', 34),
    crack: deepen('--st-c', 60),
    crackWidth: 1.3,
    trees: deepen('--st-c', 75),
    mist: lighten('--st-b', 48),
    mistOpacity: 0.52
  },
  {
    rock: deepen('--st-c', 74),
    haze: deepen('--st-c', 42),
    hazeEnd: 234,
    rim: lighten('--st-b', 12),
    crack: 'black',
    crackWidth: 1.8,
    trees: deepen('--st-c', 84),
    mist: lighten('--st-b', 34),
    mistOpacity: 0.42
  }
]

export function MoonValleyPlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const { moon, flock, stars, seas, craters, layers } = buildValley(seed, width)

  return (
    <PlateCanvas width={width}>
      <defs>
        <linearGradient id={`${id}s`} x2="0" y2="1">
          <SceneStops stops={SKY} />
        </linearGradient>
        <radialGradient id={`${id}g`}>
          <SceneStops stops={HALO} />
        </radialGradient>
        <linearGradient id={`${id}m`} x2="0" y2="1">
          <SceneStops stops={MOON} />
        </linearGradient>
        {LAYERS.map(({ rock, haze, hazeEnd }, index) => (
          <linearGradient
            key={hazeEnd}
            id={`${id}${index}`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            x2="0"
            y1="40"
            y2={hazeEnd}
          >
            <stop stopColor={rock} />
            <stop offset=".4" stopColor={rock} />
            <stop offset="1" stopColor={haze} />
          </linearGradient>
        ))}
        <clipPath id={`${id}c`}>
          <circle cx={tenths(moon.x)} cy={moon.y} r={moon.radius} />
        </clipPath>
        <path
          id={`${id}t`}
          d="M-3.6 0Q0 -1.6 0 -5Q0 -1.6 3.6 0ZM-2.7 -2.9Q0 -4.5 0 -7.9Q0 -4.5 2.7 -2.9ZM-1.7 -5.9Q0 -7.5 0 -11Q0 -7.5 1.7 -5.9Z"
        />
        <filter id={`${id}f`} x="-10%" y="-100%" width="120%" height="300%">
          <feGaussianBlur stdDeviation="10 6" />
        </filter>
      </defs>
      <rect width={width} height="240" fill={`url(#${id}s)`} />
      <g fill="white">
        {stars.map(({ x, y, radius, opacity }, index) => (
          <circle key={index} cx={x} cy={y} r={radius} opacity={opacity} />
        ))}
      </g>
      <circle cx={tenths(moon.x)} cy={moon.y} r={tenths(moon.radius * 2.1)} fill={`url(#${id}g)`} />
      <circle cx={tenths(moon.x)} cy={moon.y} r={moon.radius} fill={`url(#${id}m)`} />
      <g clipPath={`url(#${id}c)`} fill={blend('--st-b', '--st-a', 50)}>
        {seas.map((d, index) => (
          <path key={index} opacity=".24" d={d} />
        ))}
        {craters.map(({ x, y, radius }, index) => (
          <circle key={index} cx={x} cy={y} r={radius} opacity=".3" stroke="white" strokeWidth="1.2" />
        ))}
      </g>
      <path d={flock} fill={deepen('--st-c', 76)} />
      {layers.map(({ pillars, mist }, layer) => {
        const look = LAYERS[layer]
        return (
          <g key={layer}>
            {pillars.map((pillar, index) => (
              <ScenePillar
                key={index}
                pillar={pillar}
                fill={`url(#${id}${layer})`}
                rim={look.rim}
                crack={look.crack}
                crackWidth={look.crackWidth}
                treeFill={look.trees}
                treeId={`${id}t`}
              />
            ))}
            <g fill={look.mist} opacity={look.mistOpacity} filter={`url(#${id}f)`}>
              {mist.map(({ x, y, radiusX, radiusY }, index) => (
                <ellipse key={index} cx={x} cy={y} rx={radiusX} ry={radiusY} />
              ))}
            </g>
          </g>
        )
      })}
    </PlateCanvas>
  )
}
