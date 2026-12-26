import { range } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import type { PlateArtProps } from './types'

const LINES = ['NEW PB', '+2', 'SUB 10', 'DNF', 'LL SKIP', 'OLL', 'PLL', 'LOCKUP', 'GG']

const TAPES = [
  { y: 34, turn: 7, height: 40, fill: 'var(--st-body)', ink: 'var(--st-text-a)', edge: 'var(--st-a)' },
  { y: 206, turn: 5, height: 46, fill: 'var(--st-c)', ink: 'var(--card)', edge: 'none' },
  { y: 122, turn: -11, height: 54, fill: 'var(--st-a)', ink: 'var(--st-on-a)', edge: 'none' },
  { y: 66, turn: -4, height: 34, fill: 'var(--st-ink)', ink: 'var(--card)', edge: 'none' },
  { y: 176, turn: 14, height: 36, fill: 'var(--st-body)', ink: 'var(--st-text-b)', edge: 'var(--st-b)' }
]

export function TapePlate({ seed, width }: PlateArtProps) {
  const random = seededRandom(`tape:${seed}`)
  const lines = [...LINES]
  const span = width * 1.3
  const left = (width - span) / 2

  return (
    <svg
      viewBox={`0 0 ${width} 240`}
      preserveAspectRatio="xMidYMid slice"
      className="size-full font-display font-bold select-none"
    >
      {TAPES.map(({ y, turn, height, fill, ink, edge }, index) => {
        const [line] = lines.splice(Math.floor(random() * lines.length), 1)
        const size = height * 0.62
        const pitch = line.length * size * 0.66 + size * 1.1
        const shift = random() * pitch
        return (
          <g key={index} transform={`rotate(${turn} ${width / 2} ${y})`}>
            <rect x={left} y={y - height / 2} width={span} height={height} fill={fill} />
            {edge !== 'none' && (
              <path
                d={`M${left} ${y - height / 2 + 1.5}h${span}M${left} ${y + height / 2 - 1.5}h${span}`}
                stroke={edge}
                strokeWidth={3}
              />
            )}
            {range(Math.ceil(span / pitch) + 1).map((copy) => (
              <g key={copy} transform={`translate(${left + copy * pitch - shift} ${y})`} fill={ink}>
                <text y={size * 0.35} fontSize={size}>
                  {line}
                </text>
                <rect x={pitch - size * 0.74} y={-size * 0.17} width={size * 0.34} height={size * 0.34} />
              </g>
            ))}
          </g>
        )
      })}
    </svg>
  )
}
