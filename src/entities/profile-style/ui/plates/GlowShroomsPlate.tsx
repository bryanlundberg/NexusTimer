import { Fragment, useId } from 'react'
import { blend, type GradientStops } from '../../lib/sceneColors'
import { tenths } from '../../lib/sceneShapes'
import { buildGrove } from '../../lib/sceneShrooms'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import { SceneShroom } from './SceneShroom'
import { SceneShroomCap } from './SceneShroomCap'
import { SceneStops } from './SceneStops'
import type { PlateArtProps } from './types'

const NIGHT: GradientStops = [
  [deepen('--st-c', 80), 0],
  [deepen('--st-c', 46), 0.55],
  [deepen('--st-a', 55), 1]
]

const HUES = [
  { body: '--st-a', light: '--st-b' },
  { body: '--st-d', light: '--st-b' }
] as const

const DISTANT = blend('--st-c', '--st-a', 40)

export function GlowShroomsPlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const { distant, shrooms, beams, spores, grass } = buildGrove(seed, width)

  return (
    <PlateCanvas width={width}>
      <defs>
        <linearGradient id={`${id}s`} x2="0" y2="1">
          <SceneStops stops={NIGHT} />
        </linearGradient>
        {HUES.map(({ body, light }, hue) => (
          <Fragment key={body}>
            <linearGradient id={`${id}t${hue}`} x2="0" y2="1">
              <stop stopColor={lighten(light, 70)} />
              <stop offset=".22" stopColor={lighten(body, 24)} />
              <stop offset="1" stopColor={deepen(body, 60)} />
            </linearGradient>
            <radialGradient id={`${id}g${hue}`}>
              <stop stopColor={lighten(light, 20)} stopOpacity=".75" />
              <stop offset=".45" stopColor={`var(${body})`} stopOpacity=".3" />
              <stop offset="1" stopColor={`var(${body})`} stopOpacity="0" />
            </radialGradient>
            <SceneShroomCap id={`${id}m${hue}`} body={body} light={light} />
          </Fragment>
        ))}
        <filter id={`${id}f`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <linearGradient id={`${id}r`} x2="0" y2="1">
          <stop stopColor={lighten('--st-b', 60)} stopOpacity=".5" />
          <stop offset="1" stopColor="var(--st-b)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={width} height="240" fill={`url(#${id}s)`} />
      <g filter={`url(#${id}f)`}>
        <ellipse cx={tenths(width / 2)} cy="90" rx={tenths(width * 0.36)} ry="90" fill={`url(#${id}g0)`} />
        {beams.map(({ d, opacity }) => (
          <path key={d} d={d} fill={`url(#${id}r)`} opacity={opacity} />
        ))}
        <g fill={DISTANT} stroke={DISTANT} opacity=".8">
          {distant.map(({ stem, thickness, cap }) => (
            <g key={stem} opacity=".75">
              <path d={stem} strokeWidth={thickness} fill="none" />
              <path stroke="none" d={cap} />
            </g>
          ))}
        </g>
      </g>
      {shrooms.map((shroom, index) => (
        <SceneShroom
          key={index}
          shroom={shroom}
          glowFill={`url(#${id}g${shroom.hue})`}
          stemFill={`url(#${id}t${shroom.hue})`}
          grainColor={deepen(HUES[shroom.hue].body, 45)}
          capId={`${id}m${shroom.hue}`}
        />
      ))}
      <g strokeLinecap="round" fill="none">
        {spores.map(({ size, halo, d }) => (
          <Fragment key={size}>
            <path d={d} stroke={lighten('--st-b', 40)} strokeWidth={halo} opacity=".2" />
            <path d={d} stroke={lighten('--st-b', 80)} strokeWidth={size} />
          </Fragment>
        ))}
      </g>
      <path d={grass} fill={deepen('--st-c', 84)} />
    </PlateCanvas>
  )
}
