import { useId } from 'react'
import { arc, polar, range } from '../../lib/geometry'
import { coords } from '../../lib/ribbonPath'
import { seededRandom } from '../../lib/seeded-random'
import { lighten } from '../../lib/shades'
import styles from './EclipseFrame.module.css'
import { FrameCanvas } from './FrameCanvas'
import type { LayeredFrameProps } from './types'

const plume = (angle: number, length: number, width: number) => {
  const start = polar(42, angle - width)
  const rise = polar(43 + length * 0.35, angle - width * 0.42)
  const tip = polar(43 + length, angle)
  const fall = polar(43 + length * 0.35, angle + width * 0.42)
  const end = polar(42, angle + width)
  return `M${coords(start)}Q${coords(rise)} ${coords(tip)}Q${coords(fall)} ${coords(end)}Z`
}

const buildRays = () => {
  const random = seededRandom('eclipse')
  return range(120)
    .map((index) => {
      const angle = index * 3 + random() * 2
      const length = 6 + random() ** 2.4 * 13 + 3 * Math.abs(Math.sin(index / 7))
      return plume(angle, length, 2)
    })
    .join('')
}

const RAYS = buildRays()

const CORONA = [
  [8, 19],
  [47, 25],
  [83, 20],
  [122, 26],
  [160, 15],
  [203, 16],
  [238, 26],
  [276, 20],
  [312, 27],
  [342, 18]
]
  .map(([angle, length]) => plume(angle, length, 7))
  .join('')

export function EclipseFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'front') {
    return (
      <FrameCanvas>
        <radialGradient id={`${id}glint`}>
          <stop stopColor="white" />
          <stop offset="0.3" stopColor={lighten('--st-b', 50)} />
          <stop offset="1" stopColor="var(--st-b)" stopOpacity="0" />
        </radialGradient>
        <path
          d={arc(43.6, 280, 435)}
          fill="none"
          stroke={lighten('--st-b', 75)}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <g transform="translate(91.5 29)">
          <g className={styles.glint}>
            <circle r="12" fill={`url(#${id}glint)`} />
            <path d="M0 -17Q.8 -.8 17 0Q.8 .8 0 17Q-.8 .8 -17 0Q-.8 -.8 0 -17Z" fill="white" />
          </g>
        </g>
      </FrameCanvas>
    )
  }

  return (
    <FrameCanvas>
      <radialGradient id={`${id}rays`} gradientUnits="userSpaceOnUse" cx="60" cy="60" r="70">
        <stop offset="0.63" stopColor={lighten('--st-b', 70)} />
        <stop offset="0.72" stopColor="var(--st-b)" />
        <stop offset="0.84" stopColor="var(--st-a)" />
        <stop offset="1" stopColor="var(--st-c)" />
      </radialGradient>
      <radialGradient id={`${id}halo`} gradientUnits="userSpaceOnUse" cx="60" cy="60" r="68">
        <stop offset="0.62" stopColor="var(--st-a)" stopOpacity="0.7" />
        <stop offset="1" stopColor="var(--st-c)" stopOpacity="0" />
      </radialGradient>
      <circle cx="60" cy="60" r="68" fill={`url(#${id}halo)`} />
      <g className={styles.flare} fill={`url(#${id}rays)`}>
        <path d={CORONA} opacity="0.55" />
        <path d={RAYS} />
      </g>
      <circle cx="60" cy="60" r="44.8" fill="black" />
    </FrameCanvas>
  )
}
