import { notchedSquare, range } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import { ACCENT_VARS } from '../../lib/shades'
import type { PlateArtProps } from './types'

const CY = 120
const CHIP = 100
const PIN = 13
const LANE = 27
const LANES = [-3, -2, -1, 0, 1, 2, 3]
const TRACES = ['var(--st-a)', 'var(--st-b)', 'var(--st-c)'] as const

interface Board {
  traces: string[]
  pads: string[]
  holes: string
}

const dot = (x: number, y: number, radius: number) =>
  `M${(x - radius).toFixed(1)} ${y.toFixed(1)}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0${-radius * 2} 0`

const buildBoard = (seed: string, width: number, cx: number): Board => {
  const random = seededRandom(`circuit:${seed}`)
  const board: Board = { traces: TRACES.map(() => ''), pads: TRACES.map(() => ''), holes: '' }

  const finish = (tone: number, x: number, y: number) => {
    board.pads[tone] += dot(x, y, 6)
    board.holes += dot(x, y, 2.4)
  }

  for (const side of [-1, 1]) {
    const reach = side < 0 ? cx : width - cx
    for (const lane of LANES) {
      const tone = Math.floor(random() ** 1.5 * 3)
      const turn = CHIP / 2 + 12 + (3 - Math.abs(lane)) * 9
      const level = CY + lane * LANE
      const bend = turn + Math.abs(lane) * (LANE - PIN)
      const jog = bend + 30 + random() * Math.max(20, reach - bend - 70)
      const stop = random() > 0.45 ? reach + 12 : jog - 12
      board.traces[tone] +=
        `M${cx + (side * CHIP) / 2} ${CY + lane * PIN}H${cx + side * turn}L${cx + side * bend} ${level}H${(cx + side * stop).toFixed(1)}`
      if (stop < reach) {
        finish(tone, cx + side * stop, level)
        const next = (tone + 1) % 3
        if (stop + 34 < reach) {
          board.traces[next] +=
            `M${(cx + side * (stop + 24)).toFixed(1)} ${level}H${(cx + side * (reach + 12)).toFixed(1)}`
          finish(next, cx + side * (stop + 24), level)
        }
      }
    }
    for (const lane of LANES) {
      const tone = Math.floor(random() * 3)
      const x = cx + lane * PIN
      const turn = CHIP / 2 + 6 + (3 - Math.abs(lane)) * 5
      const slide = Math.abs(lane) * 9
      const end = side < 0 ? -10 : 250
      board.traces[tone] +=
        `M${x} ${CY + (side * CHIP) / 2}V${CY + side * turn}L${x + Math.sign(lane) * slide} ${CY + side * (turn + slide)}V${end}`
    }
  }

  return board
}

export function CircuitPlate({ seed, width }: PlateArtProps) {
  const cx = Math.max(200, width * 0.62)
  const { traces, pads, holes } = buildBoard(seed, width, cx)
  const random = seededRandom(`chip:${seed}`)

  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      <rect width={width} height="240" fill="var(--st-body)" />
      <g fill="none" strokeWidth="3.4" strokeLinejoin="round">
        {traces.map((d, tone) => (
          <path key={tone} d={d} stroke={TRACES[tone]} />
        ))}
      </g>
      {pads.map((d, tone) => (
        <path key={tone} d={d} fill={TRACES[tone]} />
      ))}
      <path d={holes} fill="var(--st-body-lo)" />
      <g transform={`translate(${cx - CHIP / 2} ${CY - CHIP / 2})`}>
        <path d={notchedSquare(0, 0, CHIP, 16)} fill="var(--st-body-lo)" stroke="var(--st-body-hi)" strokeWidth="2" />
        {range(9).map((index) => (
          <path
            key={index}
            d={notchedSquare(17 + (index % 3) * 23, 17 + Math.floor(index / 3) * 23, 20, 5)}
            fill={`var(${ACCENT_VARS[Math.floor(random() * ACCENT_VARS.length)]})`}
          />
        ))}
      </g>
    </svg>
  )
}
