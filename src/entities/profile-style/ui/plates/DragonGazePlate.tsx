import { useId } from 'react'
import { range } from '../../lib/geometry'
import type { GradientStops } from '../../lib/sceneColors'
import { TURN, tenths } from '../../lib/sceneShapes'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import { SceneDragonEye } from './SceneDragonEye'
import { SceneDragonScale } from './SceneDragonScale'
import { SceneStops } from './SceneStops'
import type { PlateArtProps } from './types'

const EYE = 'M-60 5C-38 -25 6 -36 58 -19C46 14 8 31 -22 24C-40 20 -52 13 -60 5Z'

const IRIS: GradientStops = [
  [lighten('--st-b', 60), 0.06],
  ['var(--st-b)', 0.34],
  [deepen('--st-b', 18), 0.6],
  [deepen('--st-d', 36), 0.86],
  ['black', 1]
]

const GLOW: GradientStops = [
  ['var(--st-b)', 0, 0.85],
  ['var(--st-b)', 0.4, 0.36],
  ['var(--st-b)', 1, 0]
]

const VIGNETTE: GradientStops = [
  ['black', 0, 0.62],
  ['black', 0.3, 0.1],
  ['black', 0.62, 0],
  ['black', 1, 0.5]
]

const BROW: GradientStops = [
  [lighten('--st-a', 34), 0],
  [deepen('--st-a', 30), 0.3],
  [deepen('--st-c', 82), 1]
]

const NOSE_SCALES = range(9)
  .map((index) => {
    const size = 1.5 - index * 0.1
    const y = 262 - index * 31 + index * index * 0.9
    return `translate(0 ${tenths(y)}) scale(${tenths(size * 1.55)} ${tenths(size)})`
  })
  .reverse()

const buildDragon = (seed: string, width: number) => {
  const random = seededRandom(`dragon:${seed}`)
  const isWide = width > 500
  const lean = 13 + random() * 5
  const slit = 13 + random() * 4

  const scales = range(isWide ? 17 : 11).flatMap((row) => {
    const radius = 40 + row * 22 * (1 + row * 0.03)
    const size = 0.56 + row * 0.035
    const count = Math.ceil((radius * 5.9) / (32 * size))
    return range(count).flatMap((index) => {
      const angle = ((index + (row % 2) / 2 + 0.25) / count) * Math.PI * 1.88 - Math.PI * 0.44
      const x = Math.cos(angle) * radius * 1.12
      const y = 150 - Math.sin(angle) * radius
      if (Math.abs(x) > width / 2 + 24 || y < -26 || y > 262) return []
      const turn = tenths(90 - (angle * 180) / Math.PI)
      const scale = (size * (0.95 + random() * 0.1)).toFixed(2)
      return [`translate(${tenths(x)} ${tenths(y)}) rotate(${turn}) scale(${scale})`]
    })
  })

  const eyes = [1, -1].map((side) => ({
    side,
    x: width / 2 + side * (isWide ? 196 : 124),
    fibers: range(44)
      .map((index) => {
        const angle = (index / 44) * TURN + random() * 0.1
        const at = (radius: number) => `${tenths(radius * Math.cos(angle) - 2)} ${tenths(radius * Math.sin(angle) - 3)}`
        return `M${at(9 + random() * 7)}L${at(24 + random() * 10)}`
      })
      .join('')
  }))

  return { lean, slit, scales: scales.reverse(), eyes }
}

export function DragonGazePlate({ seed, width }: PlateArtProps) {
  const id = useId()
  const { lean, slit, scales, eyes } = buildDragon(seed, width)
  const fills = {
    clip: `url(#${id}c)`,
    iris: `url(#${id}i)`,
    glow: `url(#${id}g)`,
    brow: `url(#${id}b)`
  }

  return (
    <PlateCanvas width={width}>
      <defs>
        <radialGradient id={`${id}i`}>
          <SceneStops stops={IRIS} />
        </radialGradient>
        <radialGradient id={`${id}g`}>
          <SceneStops stops={GLOW} />
        </radialGradient>
        <linearGradient id={`${id}v`} x2="0" y2="1">
          <SceneStops stops={VIGNETTE} />
        </linearGradient>
        <linearGradient id={`${id}b`} x2="0" y2="1">
          <SceneStops stops={BROW} />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <path d={EYE} />
        </clipPath>
        <SceneDragonScale id={`${id}p`} />
      </defs>
      <rect width={width} height="240" fill={deepen('--st-c', 86)} />
      <g transform={`translate(${tenths(width / 2)} 0)`}>
        {scales.map((transform) => (
          <use key={transform} href={`#${id}p`} transform={transform} />
        ))}
        {NOSE_SCALES.map((transform) => (
          <use key={transform} href={`#${id}p`} transform={transform} />
        ))}
      </g>
      <rect width={width} height="240" fill={`url(#${id}v)`} />
      {eyes.map(({ side, x, fibers }) => (
        <SceneDragonEye
          key={side}
          x={x}
          side={side}
          lean={lean}
          slit={slit}
          fibers={fibers}
          outline={EYE}
          fills={fills}
        />
      ))}
    </PlateCanvas>
  )
}
