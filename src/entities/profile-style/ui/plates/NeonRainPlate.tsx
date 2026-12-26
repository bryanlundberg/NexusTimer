import { useId } from 'react'
import { blend, mixColors, type GradientStops } from '../../lib/sceneColors'
import { HORIZON, NEON_TONES, buildStreet } from '../../lib/sceneNeon'
import { tenths } from '../../lib/sceneShapes'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import { SceneNeonBuilding } from './SceneNeonBuilding'
import { SceneNeonSign } from './SceneNeonSign'
import { SceneStops } from './SceneStops'
import type { PlateArtProps } from './types'

const SKY: GradientStops = [
  [deepen('--st-c', 72), 0],
  [deepen('--st-c', 28), 0.4],
  [blend('--st-a', '--st-d', 40), 0.7]
]

const GLOW: GradientStops = [
  [lighten('--st-a', 60), 0, 0.95],
  ['var(--st-a)', 0.35, 0.6],
  ['var(--st-a)', 1, 0]
]

const FACADE: GradientStops = [
  [deepen('--st-c', 90), 0],
  [deepen('--st-c', 72), 0.6],
  [mixColors(deepen('--st-a', 55), deepen('--st-c', 60), 60), 1]
]

const STREET: GradientStops = [
  [blend('--st-a', '--st-c', 40), 0],
  [deepen('--st-c', 62), 0.22],
  [deepen('--st-c', 84), 0.7]
]

export function NeonRainPlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const center = tenths(width / 2)
  const { spread, skyline, skylineWindows, buildings, signs, reflections, street, glints, wires, rain } = buildStreet(
    seed,
    width
  )

  return (
    <PlateCanvas width={width}>
      <defs>
        <linearGradient id={`${id}s`} x2="0" y2="1">
          <SceneStops stops={SKY} />
        </linearGradient>
        <radialGradient id={`${id}g`}>
          <SceneStops stops={GLOW} />
        </radialGradient>
        <linearGradient id={`${id}w`} x2="0" y2="1">
          <SceneStops stops={FACADE} />
        </linearGradient>
        {NEON_TONES.map((tone, index) => (
          <linearGradient key={tone} id={`${id}h${index}`} x2="0" y2="1">
            <stop stopColor={lighten(tone, 62)} />
            <stop offset=".4" stopColor={lighten(tone, 8)} />
            <stop offset="1" stopColor={deepen(tone, 50)} />
          </linearGradient>
        ))}
        <linearGradient id={`${id}d`} x2="0" y2="1">
          <SceneStops stops={STREET} />
        </linearGradient>
        <filter id={`${id}b`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id={`${id}r`} x="-5%" y="-5%" width="110%" height="110%">
          <feGaussianBlur stdDeviation="1.6 7" />
        </filter>
        <g id={`${id}n`}>
          {signs.map((sign, order) => (
            <SceneNeonSign key={order} sign={sign} order={order} />
          ))}
        </g>
      </defs>
      <rect width={width} height="240" fill={`url(#${id}s)`} />
      <path d={skyline} fill={blend('--st-c', '--st-a', 35)} opacity=".8" />
      <path d={skylineWindows} stroke={lighten('--st-b', 45)} strokeWidth="1.5" opacity=".65" />
      <ellipse cx={center} cy={HORIZON} rx={tenths(150 * spread)} ry="92" fill={`url(#${id}g)`} />
      {buildings.map((building, index) => (
        <SceneNeonBuilding
          key={index}
          building={building}
          facadeFill={`url(#${id}w)`}
          shopFill={`url(#${id}h${building.tone})`}
        />
      ))}
      <path d={street} fill={`url(#${id}d)`} />
      <g filter={`url(#${id}r)`}>
        {reflections.map(({ d, hue }, index) => (
          <path key={index} d={d} fill={lighten(hue, 12)} opacity=".85" />
        ))}
        <ellipse
          cx={center}
          cy={HORIZON + 40}
          rx={tenths(20 * spread)}
          ry="26"
          fill={lighten('--st-a', 35)}
          opacity=".5"
        />
      </g>
      <path d={glints} stroke="white" strokeWidth="1.1" opacity=".45" strokeLinecap="round" />
      <use href={`#${id}n`} filter={`url(#${id}b)`} />
      <use href={`#${id}n`} />
      <path d={wires} stroke="black" strokeWidth="1.6" fill="none" />
      <path d={rain} stroke="white" strokeWidth=".9" opacity=".5" strokeLinecap="round" />
    </PlateCanvas>
  )
}
