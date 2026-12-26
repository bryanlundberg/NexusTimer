import { useId } from 'react'
import { rounded } from '../../lib/contour'
import {
  DRAGON_BELLY,
  DRAGON_BODY,
  DRAGON_PLATES,
  DRAGON_SCALES,
  DRAGON_SHEEN,
  DRAGON_SPIKES,
  flamePath,
  onBody
} from '../../lib/contourDragon'
import { INK } from '../../lib/contourInk'
import { polar } from '../../lib/geometry'
import { deepen, lighten } from '../../lib/shades'
import { DragonClaw } from './DragonClaw'
import styles from './DragonFrame.module.css'
import { DragonHead } from './DragonHead'
import { FrameCanvas } from './FrameCanvas'
import { LinearFade } from './LinearFade'
import type { LayeredFrameProps } from './types'

const [TAIL_X, TAIL_Y] = onBody(0.965, 0)
const TAIL_FLAMES = [
  [-134, 13],
  [-64, 15],
  [-100, 21]
]
  .map(([degrees, length]) => flamePath(TAIL_X, TAIL_Y, degrees, length, 3))
  .join('')
const PEARL = polar(59, 43)
  .map((value) => rounded(value))
  .join(' ')

export function DragonFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'back') {
    return (
      <FrameCanvas>
        <circle cx="60" cy="60" r="44.4" fill={INK} />
        <circle cx="60" cy="60" r="43.6" fill="var(--st-b)" />
      </FrameCanvas>
    )
  }

  return (
    <FrameCanvas>
      <LinearFade
        id={`${id}body`}
        from={[20, 0]}
        to={[90, 120]}
        stops={[
          [0, lighten('--st-a', 22)],
          [0.5, 'var(--st-a)'],
          [1, deepen('--st-a', 38)]
        ]}
      />
      <radialGradient id={`${id}pearl`} cx=".36" cy=".3">
        <stop stopColor="white" />
        <stop offset=".45" stopColor={lighten('--st-d', 45)} />
        <stop offset="1" stopColor="var(--st-d)" />
      </radialGradient>
      <g strokeLinejoin="round">
        <g className={styles.whip}>
          <path d={TAIL_FLAMES} fill="var(--st-b)" stroke={INK} strokeWidth=".9" />
        </g>
        <path d={DRAGON_SPIKES} fill="var(--st-b)" stroke={INK} strokeWidth=".8" />
        <path d={DRAGON_BODY} fill={`url(#${id}body)`} />
        <path d={DRAGON_SCALES} fill="none" stroke={deepen('--st-a', 55)} strokeWidth=".7" />
        <path d={DRAGON_BELLY} fill={lighten('--st-b', 55)} />
        <path d={DRAGON_PLATES} stroke={deepen('--st-b', 45)} strokeWidth=".7" />
        <path d={DRAGON_SHEEN} fill="none" stroke="white" strokeWidth="1.1" strokeLinecap="round" opacity=".5" />
        <path
          d={DRAGON_SHEEN}
          className={styles.sheen}
          pathLength="1"
          fill="none"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d={DRAGON_BODY} fill="none" stroke={INK} strokeWidth="1.2" />
      </g>
      <DragonClaw progress={0.27} />
      <DragonClaw progress={0.68} turn={-6} />
      <g transform={`translate(${PEARL})`}>
        <g className={styles.pearl}>
          <circle r="9.5" fill="var(--st-d)" opacity=".28" />
          <circle r="5.6" fill={`url(#${id}pearl)`} stroke={INK} strokeWidth=".8" />
        </g>
      </g>
      <DragonHead />
    </FrameCanvas>
  )
}
