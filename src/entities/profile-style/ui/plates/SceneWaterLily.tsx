import { range } from '../../lib/geometry'
import { tenths } from '../../lib/sceneShapes'
import { deepen, lighten } from '../../lib/shades'

const WHORLS = [
  { count: 10, length: 24, fill: lighten('--st-d', 20) },
  { count: 8, length: 18, fill: lighten('--st-d', 52) },
  { count: 5, length: 12, fill: 'white' }
]

const petalOf = (length: number) => {
  const at = (x: number, y: number) => `${tenths(length * x)} ${tenths(length * y)}`
  return `M0 0C${at(-0.36, -0.4)} ${at(-0.24, -0.8)} 0 ${-length}C${at(0.24, -0.8)} ${at(0.36, -0.4)} 0 0Z`
}

const PETALS = WHORLS.flatMap(({ count, length, fill }, whorl) =>
  range(count).map((petal) => ({ d: petalOf(length), fill, turn: tenths((petal / count) * 360 + whorl * 17) }))
)

export function SceneWaterLily({ id }: { id: string }) {
  return (
    <g id={id}>
      {PETALS.map(({ d, fill, turn }, index) => (
        <path
          key={index}
          transform={`rotate(${turn})`}
          d={d}
          fill={fill}
          stroke={deepen('--st-d', 25)}
          strokeWidth=".5"
        />
      ))}
      <circle r="3.6" fill="var(--st-b)" />
    </g>
  )
}
