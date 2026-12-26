import { useId } from 'react'
import { buildMaze } from '../../lib/sceneMaze'
import { deepen } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

export function CoralMazePlate({ seed, width }: PlateArtProps) {
  const id = useId()

  return (
    <PlateCanvas width={width}>
      <defs>
        <path id={id} d={buildMaze(seed, width)} />
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={width * 0.6} y2="240">
          <stop stopColor="var(--st-b)" />
          <stop offset=".5" stopColor="var(--st-a)" />
          <stop offset="1" stopColor="var(--st-c)" />
        </linearGradient>
        <filter id={`${id}f`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b" />
          <feSpecularLighting
            in="b"
            surfaceScale="5"
            specularConstant=".75"
            specularExponent="34"
            lightingColor="white"
            result="s"
          >
            <feDistantLight azimuth="235" elevation="42" />
          </feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="t" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="t" />
          </feMerge>
        </filter>
      </defs>
      <rect width={width} height="240" fill={deepen('--st-c', 72)} />
      <use href={`#${id}`} x="3" y="6" fill="black" opacity=".45" />
      <g filter={`url(#${id}f)`}>
        <use href={`#${id}`} fill={`url(#${id}g)`} />
      </g>
    </PlateCanvas>
  )
}
