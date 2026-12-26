import { useId } from 'react'
import { mixColors, type GradientStops } from '../../lib/sceneColors'
import { buildPond } from '../../lib/sceneKoi'
import { tenths } from '../../lib/sceneShapes'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import { SceneKoiFish } from './SceneKoiFish'
import { SceneLilyPad } from './SceneLilyPad'
import { SceneStops } from './SceneStops'
import { SceneWaterLily } from './SceneWaterLily'
import type { PlateArtProps } from './types'

const WATER: GradientStops = [
  [mixColors(deepen('--st-a', 25), 'var(--st-c)', 60), 0],
  [deepen('--st-c', 52), 0.4],
  [deepen('--st-c', 76), 1]
]

const RIPPLES = [
  { radius: 16, thickness: 1.6, opacity: 0.5 },
  { radius: 27, thickness: 1.15, opacity: 0.36 },
  { radius: 40, thickness: 0.7, opacity: 0.22 }
]

export function KoiPondPlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const { ripple, fishes, pads, lilies } = buildPond(seed, width)

  return (
    <PlateCanvas width={width}>
      <defs>
        <linearGradient id={`${id}w`} x2="0" y2="1">
          <SceneStops stops={WATER} />
        </linearGradient>
        <pattern id={`${id}s`} width="6" height="5" patternUnits="userSpaceOnUse">
          <path
            d="M6 0Q2 0 2 2.5Q2 5 6 5M3 -2.5Q-1 -2.5 -1 0Q-1 2.5 3 2.5M3 2.5Q-1 2.5 -1 5Q-1 7.5 3 7.5"
            fill="none"
            stroke="black"
            strokeWidth=".55"
            opacity=".3"
          />
        </pattern>
        <filter id={`${id}f`} x="-10%" y="-10%" width="120%" height="120%">
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .6 0" />
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id={`${id}t`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="turbulence" baseFrequency=".012 .02" numOctaves="1" seed={ripple} />
          <feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 -7 0 0 0 1.15" result="n" />
          <feComposite in="SourceGraphic" in2="n" operator="in" result="c" />
          <feGaussianBlur in="c" stdDeviation="1.2" />
        </filter>
        <SceneWaterLily id={`${id}l`} />
        <SceneLilyPad id={`${id}p`} />
        <g id={`${id}k`}>
          {fishes.map((fish, index) => (
            <SceneKoiFish key={index} fish={fish} clipId={`${id}c${index}`} scalesId={`${id}s`} />
          ))}
        </g>
      </defs>
      <rect width={width} height="240" fill={`url(#${id}w)`} />
      <rect width={width} height="240" fill={lighten('--st-a', 45)} opacity=".4" filter={`url(#${id}t)`} />
      <use href={`#${id}k`} transform="translate(12 18)" filter={`url(#${id}f)`} />
      <use href={`#${id}k`} />
      <g fill="none" stroke="white">
        {fishes
          .slice(0, 5)
          .flatMap(({ x, y }, index) =>
            RIPPLES.map(({ radius, thickness, opacity }) => (
              <ellipse
                key={`${index}-${radius}`}
                cx={tenths(x + (index % 2 ? 40 : -36))}
                cy={tenths(y - 48)}
                rx={radius}
                ry={tenths(radius * 0.9)}
                strokeWidth={thickness}
                opacity={opacity}
              />
            ))
          )}
      </g>
      {pads.map(({ x, y, scale, turn }, index) => (
        <g key={index} transform={`translate(${x} ${y}) rotate(${tenths(turn)}) scale(${scale})`}>
          <path
            d="M6 10L46 20A44 44 0 1 1 46 0Z"
            fill="black"
            opacity=".35"
            transform={`rotate(${tenths(-turn)}) translate(5 9) rotate(${tenths(turn)})`}
          />
          <use href={`#${id}p`} />
        </g>
      ))}
      {lilies.map(({ x, y }, index) => (
        <use key={index} href={`#${id}l`} transform={`translate(${x} ${y})`} />
      ))}
    </PlateCanvas>
  )
}
