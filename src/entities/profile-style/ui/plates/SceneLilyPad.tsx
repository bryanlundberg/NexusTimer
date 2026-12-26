import { range } from '../../lib/geometry'
import { tenths } from '../../lib/sceneShapes'
import { deepen, lighten } from '../../lib/shades'

const VEINS = range(9)
  .map((vein) => {
    const angle = 0.75 + vein * 0.6
    const at = (radius: number, turn: number) => `${tenths(Math.cos(turn) * radius)} ${tenths(Math.sin(turn) * radius)}`
    return `M0 0Q${at(20, angle + 0.12)} ${at(37, angle)}`
  })
  .join('')

export function SceneLilyPad({ id }: { id: string }) {
  return (
    <g id={id}>
      <path
        d="M0 0L38 12A40 40 0 1 1 39 -8Z"
        fill={deepen('--st-a', 40)}
        stroke={lighten('--st-a', 25)}
        strokeWidth="1.6"
      />
      <path d="M0 0L30 9.5A32 32 0 1 1 31 -6Z" fill="var(--st-a)" opacity=".5" />
      <path d={VEINS} stroke={deepen('--st-a', 66)} strokeWidth="1.3" fill="none" />
    </g>
  )
}
