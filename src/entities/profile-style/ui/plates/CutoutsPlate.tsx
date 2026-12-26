import { range } from '../../lib/geometry'
import { CUTOUTS } from '../../lib/plateCutouts'
import { toTenth } from '../../lib/platePaths'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const PAIRS = [
  { ground: 'var(--st-a)', ink: lighten('--st-d', 78) },
  { ground: deepen('--st-c', 58), ink: lighten('--st-d', 25) },
  { ground: 'var(--st-b)', ink: deepen('--st-a', 68) },
  { ground: 'var(--st-c)', ink: lighten('--st-b', 78) },
  { ground: 'var(--st-d)', ink: deepen('--st-c', 62) },
  { ground: deepen('--st-a', 60), ink: 'var(--st-b)' }
]

const buildBlocks = (seed: string, width: number) => {
  const random = seededRandom(`cutouts:${seed}`)
  const start = Math.floor(random() * PAIRS.length)
  const columns = Math.round(width / 88)
  const cell = width / columns
  const slots = range(columns).flatMap((column) => {
    const cut = 104 + random() * 52
    return [
      { column, y: -4, height: cut + 4 },
      { column, y: cut, height: 246 - cut }
    ]
  })

  return slots.map(({ column, y, height }, index) => {
    const { ground, ink } = PAIRS[(start + index * 5 + Math.floor(column / 3)) % PAIRS.length]
    const cutout = CUTOUTS[(index * 3 + Math.floor(column / 2) + start) % CUTOUTS.length]
    const centerX = toTenth((column + 0.5) * cell)
    const centerY = toTenth(y + height / 2 + (index % 2 ? 0 : 10))
    const tilt = toTenth((random() - 0.5) * 44)
    const scale = Math.min(1.04, height / 116).toFixed(2)
    return {
      ground,
      x: toTenth(column * cell - 0.3),
      y: toTenth(y),
      width: toTenth(cell + 0.6),
      height: toTenth(height),
      transform: `translate(${centerX} ${centerY}) rotate(${tilt}) scale(${scale})`,
      layers: cutout((random() - 0.5) * 22, ink, ground)
    }
  })
}

export function CutoutsPlate({ seed, width }: PlateArtProps) {
  const blocks = buildBlocks(seed, width)

  return (
    <PlateCanvas width={width}>
      {blocks.map((block, index) => (
        <rect key={index} x={block.x} y={block.y} width={block.width} height={block.height} fill={block.ground} />
      ))}
      {blocks.map(({ transform, layers }, index) => (
        <g key={index} transform={transform} strokeLinecap="round">
          {layers.map((layer) => (
            <path key={layer.d} {...layer} />
          ))}
        </g>
      ))}
    </PlateCanvas>
  )
}
