import { useId } from 'react'
import { range } from '../../lib/geometry'
import { fixed } from '../../lib/ribbonPath'
import { deepen, lighten, type AccentVar } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import styles from './LotusFrame.module.css'
import type { LayeredFrameProps } from './types'

interface PetalRow {
  reach: number
  width: number
  turn: number
  from: AccentVar
  to: AccentVar
  light: number
}

const ROWS: readonly PetalRow[] = [
  { reach: 66, width: 15, turn: 0, from: '--st-c', to: '--st-a', light: 25 },
  { reach: 61, width: 14, turn: 20, from: '--st-a', to: '--st-a', light: 48 },
  { reach: 54.5, width: 11.5, turn: 0, from: '--st-a', to: '--st-b', light: 60 }
]

const petalPath = (reach: number, width: number) => {
  const top = 60 - reach
  const middle = fixed(18 - (reach - 44) * 0.35)
  const shoulder = fixed(top + reach * 0.13)
  const neck = fixed(top + reach * 0.05)
  const across = (amount: number) => fixed(60 + width * amount, 2)
  return `M60 30C${across(-0.9)} 28 ${across(-1.25)} ${middle} ${across(-0.62)} ${shoulder}Q${across(-0.2)} ${neck} 60 ${top}Q${across(0.2)} ${neck} ${across(0.62)} ${shoulder}C${across(1.25)} ${middle} ${across(0.9)} 28 60 30Z`
}

const veinsPath = (reach: number, width: number) => {
  const side = (from: number, way: 1 | -1) =>
    `M${from} 20Q${fixed(60 + way * width * 0.5)} ${fixed(72 - reach)} ${fixed(60 + way * width * 0.3)} ${fixed(69 - reach)}`
  return `M60 20V${fixed(66 - reach)}${side(56, -1)}${side(64, 1)}`
}

const PETAL_ROWS = ROWS.map((row, index) => ({
  ...row,
  petal: petalPath(row.reach, row.width),
  veins: veinsPath(row.reach, row.width),
  delay: `${(index - 2) * 80}ms`
}))

export function LotusFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'front') {
    return (
      <FrameCanvas>
        <circle cx="60" cy="60" r="43.2" fill="none" stroke={lighten('--st-b', 70)} strokeWidth="2.2" />
      </FrameCanvas>
    )
  }

  return (
    <FrameCanvas>
      <g transform="translate(0 -1.5)">
        {PETAL_ROWS.map(({ reach, turn, from, to, light, petal, veins, delay }) => (
          <g key={reach} className={styles.bloom} style={{ animationDelay: delay }}>
            <linearGradient id={`${id}${light}`} gradientUnits="userSpaceOnUse" x1="60" x2="60" y1="21" y2={60 - reach}>
              <stop stopColor={deepen(from, 48)} />
              <stop offset="0.55" stopColor={`color-mix(in oklab, var(${from}), var(${to}))`} />
              <stop offset="1" stopColor={lighten(to, light)} />
            </linearGradient>
            {range(9).map((index) => (
              <g key={index} transform={`rotate(${index * 40 + turn} 60 60)`}>
                <path d={petal} fill={`url(#${id}${light})`} stroke={deepen('--st-c', 55)} strokeWidth="0.7" />
                <path d={veins} fill="none" stroke="white" strokeWidth="0.6" opacity="0.38" />
              </g>
            ))}
          </g>
        ))}
      </g>
    </FrameCanvas>
  )
}
