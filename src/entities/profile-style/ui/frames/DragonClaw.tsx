import { rounded } from '../../lib/contour'
import { flamePath, spineAngle, spineRadius } from '../../lib/contourDragon'
import { INK } from '../../lib/contourInk'
import { polar } from '../../lib/geometry'
import { lighten } from '../../lib/shades'

const TUFT = flamePath(6, -3, -18, 12, 2.2) + flamePath(6, 0, 12, 9, 1.8)
const TOES = [
  { x: -3.2, turn: 30 },
  { x: 0, turn: 0 },
  { x: 3.2, turn: -30 }
]

export function DragonClaw({ progress, turn = 0 }: { progress: number; turn?: number }) {
  const degrees = spineAngle(progress)
  const [x, y] = polar(spineRadius(progress) - 1, degrees)

  return (
    <g
      transform={`translate(${rounded(x)} ${rounded(y)}) rotate(${rounded(degrees + turn)})`}
      stroke={INK}
      strokeWidth=".9"
      strokeLinejoin="round"
    >
      <path d={TUFT} fill="var(--st-b)" />
      <path d="M-4.6 -2C-5 2 -5.4 6 -4 9H4C5.4 6 5 2 4.6 -2Z" fill="var(--st-a)" />
      <path d="M-8.6 -4C-8 -9 6 -9.6 9 -4C9.4 .6 4 3 0 3C-4 3 -9 .6 -8.6 -4Z" fill={lighten('--st-a', 10)} />
      {TOES.map((toe) => (
        <g key={toe.turn} transform={`translate(${toe.x} 8) rotate(${toe.turn})`}>
          <path d="M-1.5 5C-1.2 8 -.4 9.4 .6 10.4C1.5 8.6 1.8 7 1.5 5Z" fill="white" />
          <path d="M-2 -1C-2.7 2 -2.6 5 -1.9 6.4Q0 7.6 1.9 6.4C2.6 5 2.7 2 2 -1Z" fill={lighten('--st-a', 14)} />
        </g>
      ))}
      <path
        d="M-4.6 -4C-3 -6 2 -6.4 5 -4"
        fill="none"
        stroke="white"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity=".55"
      />
    </g>
  )
}
