import { useId } from 'react'
import { range, type Point } from '../../lib/geometry'
import { compactLine, simplifyLine } from '../../lib/platePaths'
import { seededRandom } from '../../lib/seeded-random'
import { deepen } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const STRIPE = 8.5
const HEIGHTS = range(48).map((step) => step * 7 - 45)
const HEIGHTS_BACK = [...HEIGHTS].reverse()

const buildStripes = (seed: string, width: number) => {
  const random = seededRandom(`mirage:${seed}`)
  const bulges = range(Math.max(2, Math.round(width / 190))).map((index, _, all) => ({
    x: ((index + 0.2 + random() * 0.6) / all.length) * width,
    y: 50 + random() * 100,
    size: 44 + random() * 22,
    strength: index % 2 ? 1.25 : 1.6
  }))
  const sway = random() * 6
  const warp = (x: number, y: number): Point => {
    let warpedX = x + 13 * Math.sin(y / 36 + sway)
    let warpedY = y
    for (const bulge of bulges) {
      const [dx, dy] = [x - bulge.x, y - bulge.y]
      const push = bulge.strength * Math.exp(-(dx ** 2 + dy ** 2) / (2 * bulge.size ** 2))
      warpedX += dx * push
      warpedY += dy * push
    }
    return [warpedX, warpedY]
  }

  return range(Math.ceil((width + 80) / STRIPE / 2))
    .map((index) => {
      const x = index * STRIPE * 2 - 40
      const left = simplifyLine(HEIGHTS.map((y) => warp(x, y)))
      const right = simplifyLine(HEIGHTS_BACK.map((y) => warp(x + STRIPE, y)))
      return `${compactLine([...left, ...right])}Z`
    })
    .join('')
}

export function MiragePlate({ seed, width }: PlateArtProps) {
  const id = useId()

  return (
    <PlateCanvas width={width}>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2={width} y2="120">
        <stop stopColor="var(--st-a)" />
        <stop offset=".35" stopColor="var(--st-b)" />
        <stop offset=".7" stopColor="var(--st-c)" />
        <stop offset="1" stopColor="var(--st-a)" />
      </linearGradient>
      <rect width={width} height="240" fill={deepen('--st-c', 80)} />
      <path fill={`url(#${id})`} d={buildStripes(seed, width)} />
    </PlateCanvas>
  )
}
