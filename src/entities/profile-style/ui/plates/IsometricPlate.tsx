import { range } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import type { PlateArtProps } from './types'

const EDGE = 25
const WIDTH = EDGE * Math.sqrt(3)
const HALF = WIDTH / 2

const FACES = {
  top: `l${HALF.toFixed(2)} ${-EDGE / 2}l${HALF.toFixed(2)} ${EDGE / 2}l${(-HALF).toFixed(2)} ${EDGE / 2}Z`,
  left: `l${HALF.toFixed(2)} ${EDGE / 2}v${EDGE}l${(-HALF).toFixed(2)} ${-EDGE / 2}Z`,
  right: `m${WIDTH.toFixed(2)} 0l${(-HALF).toFixed(2)} ${EDGE / 2}v${EDGE}l${HALF.toFixed(2)} ${-EDGE / 2}Z`
}

const buildCubes = (seed: string, width: number) => {
  const columns = Math.ceil(width / WIDTH) + 1
  const random = seededRandom(`isometric:${seed}`)
  const tones = { base: '', left: '', right: '', lit: '', litLeft: '', litRight: '', spark: '' }

  for (const row of range(8)) {
    for (const column of range(columns)) {
      const x = column * WIDTH + (row % 2 ? HALF : 0) - HALF
      const y = row * EDGE * 1.5 - 4
      const at = `M${x.toFixed(1)} ${y.toFixed(1)}`
      const roll = random()
      const lit = roll > 0.74
      tones[lit ? 'lit' : 'base'] += at + FACES.top
      tones[lit ? 'litLeft' : 'left'] += at + FACES.left
      tones[lit ? 'litRight' : 'right'] += at + FACES.right
      if (roll > 0.66 && roll < 0.74) tones.spark += at + FACES.top
    }
  }

  return tones
}

export function IsometricPlate({ seed, width }: PlateArtProps) {
  const cubes = buildCubes(seed, width)

  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <path d={cubes.base} fill="var(--st-a)" opacity="0.34" />
      <path d={cubes.left} fill="var(--st-a)" opacity="0.2" />
      <path d={cubes.right} fill="var(--st-a)" opacity="0.09" />
      <path d={cubes.lit} fill="var(--st-a)" />
      <path d={cubes.litLeft} fill="var(--st-a)" opacity="0.72" />
      <path d={cubes.litRight} fill="var(--st-a)" opacity="0.46" />
      <path d={cubes.spark} fill="var(--st-b)" />
    </svg>
  )
}
