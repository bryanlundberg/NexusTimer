import { notchedSquare, range } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import type { PlateArtProps } from './types'

const STICKER = 17
const PITCH = 18.6
const FACE = PITCH * 3 + 5
const STEP_X = FACE * 4 + 14
const STEP_Y = FACE * 2 + 8

const TILT = -13

const FACES = [
  [1, 0],
  [0, 1],
  [1, 1],
  [2, 1],
  [3, 1],
  [1, 2]
] as const

const TONES = [
  { fill: 'var(--st-ink)', opacity: 0.85 },
  { fill: 'var(--st-c)', opacity: 1 },
  { fill: 'var(--st-a)', opacity: 1 },
  { fill: 'var(--st-b)', opacity: 1 },
  { fill: 'var(--st-a)', opacity: 0.38 },
  { fill: 'var(--st-d)', opacity: 0.8 }
]

const buildNets = (seed: string, width: number) => {
  const random = seededRandom(`nets:${seed}`)
  const paths = TONES.map(() => '')
  const cos = Math.cos((TILT * Math.PI) / 180)
  const sin = Math.sin((TILT * Math.PI) / 180)
  const isVisible = (x: number, y: number) => {
    const across = x + STICKER / 2 - width / 2
    const down = y + STICKER / 2 - 120
    return Math.abs(across * cos - down * sin) < width / 2 + 13 && Math.abs(across * sin + down * cos) < 133
  }

  for (const row of range(4)) {
    for (const column of range(Math.ceil(width / STEP_X) + 1)) {
      const left = column * STEP_X - (row % 2 ? 40 : FACE * 2 + 47)
      const top = row * STEP_Y - FACE * 1.7
      const pool = TONES.flatMap((_, tone) => range(8).map(() => tone))
      FACES.forEach(([faceX, faceY], face) => {
        for (const index of range(9)) {
          const tone = index === 4 ? face : pool.splice(Math.floor(random() * pool.length), 1)[0]
          const x = left + faceX * FACE + (index % 3) * PITCH
          const y = top + faceY * FACE + Math.floor(index / 3) * PITCH
          if (isVisible(x, y)) paths[tone] += notchedSquare(x, y, STICKER, 4)
        }
      })
    }
  }

  return paths
}

export function NetsPlate({ seed, width }: PlateArtProps) {
  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <g transform={`rotate(${TILT} ${width / 2} 120)`}>
        {buildNets(seed, width).map((d, tone) => (
          <path key={tone} d={d} {...TONES[tone]} />
        ))}
      </g>
    </svg>
  )
}
