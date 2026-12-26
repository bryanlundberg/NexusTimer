import { useId } from 'react'
import { range, type Point } from '../../lib/geometry'
import { compactLine, toTenth } from '../../lib/platePaths'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const buildLava = (seed: string, width: number) => {
  const random = seededRandom(`lava:${seed}`)
  const drops = range(Math.round(width / 19)).map((index, _, all) => ({
    x: ((index + random()) / all.length) * width,
    y: 30 + random() * 170,
    size: 9 + random() ** 1.6 * 27
  }))
  const edge = range(Math.ceil(width / 20) + 2).map((step): Point => [
    step * 20 - 10,
    24 + 13 * Math.sin(step * 0.9 + random()) + 9 * Math.sin(step * 0.37)
  ])
  const blobs = drops.map(({ x, y, size }) => ({
    x: toTenth(x),
    y: toTenth(y),
    radiusX: toTenth(size),
    radiusY: toTenth(size * (1 + random() * 0.5))
  }))
  return { ceiling: `${compactLine(edge)}V-20H-20Z`, blobs }
}

export function LavaPlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const { ceiling, blobs } = buildLava(seed, width)

  return (
    <PlateCanvas width={width}>
      <defs>
        <filter id={`${id}melt`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation="8" result="soft" />
          <feColorMatrix in="soft" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 24 -11" result="goo" />
          <feGaussianBlur in="goo" stdDeviation="5" result="relief" />
          <feSpecularLighting
            in="relief"
            surfaceScale="6"
            specularConstant=".85"
            specularExponent="22"
            lightingColor="white"
            result="light"
          >
            <feDistantLight azimuth="235" elevation="48" />
          </feSpecularLighting>
          <feComposite in="light" in2="goo" operator="in" result="shine" />
          <feMerge>
            <feMergeNode in="goo" />
            <feMergeNode in="shine" />
          </feMerge>
        </filter>
        <linearGradient
          id={`${id}lava`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="110"
          y1="20"
          y2="200"
          spreadMethod="reflect"
        >
          <stop stopColor={lighten('--st-b', 12)} />
          <stop offset=".5" stopColor="var(--st-a)" />
          <stop offset="1" stopColor="var(--st-c)" />
        </linearGradient>
        <linearGradient id={`${id}back`} x2="0" y2="1">
          <stop stopColor={deepen('--st-c', 74)} />
          <stop offset="1" stopColor={deepen('--st-a', 42)} />
        </linearGradient>
      </defs>
      <rect width={width} height="240" fill={`url(#${id}back)`} />
      <g filter={`url(#${id}melt)`} fill={`url(#${id}lava)`}>
        <path d={ceiling} />
        {blobs.map(({ x, y, radiusX, radiusY }, index) => (
          <ellipse key={index} cx={x} cy={y} rx={radiusX} ry={radiusY} />
        ))}
      </g>
    </PlateCanvas>
  )
}
