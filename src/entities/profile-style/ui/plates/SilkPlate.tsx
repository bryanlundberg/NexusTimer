import { useId } from 'react'
import { range } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import type { AccentVar } from '../../lib/shades'
import type { PlateArtProps } from './types'

const STRIPS = 40
const FOLD = 10
const STRIDE = 66
const DYES: readonly AccentVar[] = ['--st-c', '--st-a', '--st-b', '--st-a', '--st-c']

const dyeOf = (strip: number) => {
  const place = (strip / (STRIPS - 1)) * (DYES.length - 1)
  const from = Math.min(DYES.length - 2, Math.floor(place))
  return `color-mix(in oklab, var(${DYES[from]}), var(${DYES[from + 1]}) ${Math.round((place - from) * 100)}%)`
}

const shadeOf = (strip: number) => {
  const turn = (strip % FOLD) / FOLD
  return turn < 0.3
    ? `color-mix(in oklab, ${dyeOf(strip)}, white ${Math.round((1 - turn / 0.3) * 38)}%)`
    : `color-mix(in oklab, ${dyeOf(strip)}, var(--card) ${Math.round(((turn - 0.3) / 0.7) ** 1.3 * 80)}%)`
}

const buildStrips = (seed: string, width: number) => {
  const random = seededRandom(`silk:${seed}`)
  const phase = random() * 6.28
  const sway = random() * 6.28

  return range(STRIPS).map((strip) => {
    const height = (x: number) =>
      strip * (8 + 1.9 * Math.sin(x / 118 + sway)) -
      66 +
      24 * Math.sin(x / 96 + phase + strip * 0.03) +
      9 * Math.sin(x / 61 - phase + strip * 0.07)
    const rise = (x: number) => ((height(x + 4) - height(x - 4)) / 8) * (STRIDE / 3)
    const at = (x: number, y: number) => `${x.toFixed(0)} ${y.toFixed(1)}`
    const nodes = range(Math.ceil(width / STRIDE) + 2).map((step) => step * STRIDE - 20)
    const [first, second, ...rest] = nodes
    const handle = (x: number) => at(x - STRIDE / 3, height(x) - rise(x))
    const lead = at(first + STRIDE / 3, height(first) + rise(first))
    const start = `M${at(first, height(first))}C${lead} ${handle(second)} ${at(second, height(second))}`
    return `${start}S${rest.map((x) => `${handle(x)} ${at(x, height(x))}`).join(' ')}V290H-20Z`
  })
}

export function SilkPlate({ seed, width }: PlateArtProps) {
  const id = useId()

  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <filter id={id} x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
        <feGaussianBlur stdDeviation="3.4" />
      </filter>
      <g filter={`url(#${id})`}>
        {buildStrips(seed, width).map((d, strip) => (
          <path key={strip} d={d} fill={shadeOf(strip)} />
        ))}
      </g>
    </svg>
  )
}
