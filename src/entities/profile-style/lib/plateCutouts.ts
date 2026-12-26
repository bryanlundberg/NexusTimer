import { polygon, range, type Point } from './geometry'
import { compactLine, toTenth } from './platePaths'

interface CutoutLayer {
  d: string
  fill: string
  stroke?: string
  strokeWidth?: number
  strokeLinejoin?: 'round'
}

type Cutout = (bend: number, ink: string, ground: string) => CutoutLayer[]

const blob = (lobes: number, size: number, depth: number) =>
  polygon(
    range(lobes * 14).map((step): Point => {
      const angle = (step / (lobes * 14)) * 6.283
      const radius = size * (1 - depth + depth * Math.cos(angle * lobes))
      return [radius * Math.sin(angle), -radius * Math.cos(angle)]
    })
  )

const disc = (radius: number) =>
  `M${-radius} 0a${radius} ${radius} 0 1 1 ${radius * 2} 0a${radius} ${radius} 0 1 1 ${-radius * 2} 0Z`

const frond: Cutout = (bend, ink) => {
  const stemAt = (place: number): Point => [bend * Math.sin(place * 3.1), 46 - place * 92]
  const lobes = range(4).flatMap((pair) =>
    [1, -1].map((side) => {
      const [x, y] = stemAt((pair + 0.2) / 4.2)
      const length = 30 - pair * 4.5
      const tipX = toTenth(x + side * length)
      return `M${toTenth(x)} ${toTenth(y)}Q${tipX} ${toTenth(y + 4)} ${tipX} ${toTenth(y - length * 0.62)}`
    })
  )
  const stem = compactLine(range(9).map((step) => stemAt(step / 8)))
  return [
    { d: lobes.join(''), fill: 'none', stroke: ink, strokeWidth: 10 },
    { d: stem, fill: 'none', stroke: ink, strokeWidth: 8 }
  ]
}

const flower: Cutout = (_bend, ink, ground) => [
  { d: blob(6, 35, 0.26), fill: ink },
  { d: disc(9.5), fill: ground },
  { d: disc(4), fill: ink }
]

const leaf: Cutout = (bend, ink, ground) => [
  { d: 'M0 48C-46 24 -34 -26 4 -50C38 -22 42 26 0 48Z', fill: ink },
  {
    d: `M0 52Q${toTenth(bend * 0.4)} 0 3 -34M-3 26L-40 10M-3 8L-38 -10M-1 -9L-28 -28M3 26L40 8M3 8L38 -12M3 -9L28 -30`,
    fill: 'none',
    stroke: ground,
    strokeWidth: 4.6
  }
]

const squiggle: Cutout = (_bend, ink) => [
  {
    d: 'M-27 42C-4 40 -34 14 -14 10C6 6 -22 -14 0 -20C16 -24 0 -40 18 -46C36 -46 20 -26 26 -14C34 0 10 2 18 16C24 30 4 26 4 40C0 52 -24 54 -27 42Z',
    fill: ink,
    stroke: ink,
    strokeWidth: 6,
    strokeLinejoin: 'round'
  }
]

const shell: Cutout = (_bend, ink, ground) => [
  { d: blob(11, 37, 0.13), fill: ink },
  { d: 'M0 2A5 5 0 1 1 7 -5A13 13 0 1 1 -14 -2', fill: 'none', stroke: ground, strokeWidth: 5 }
]

export const CUTOUTS: readonly Cutout[] = [frond, flower, leaf, squiggle, shell]
