import type { Point } from '../../lib/geometry'
import { blend } from '../../lib/sceneColors'
import { closedPath, openPath, tenths } from '../../lib/sceneShapes'
import { WAVE_BACK, WAVE_FACE, type Breaker } from '../../lib/sceneWave'
import { deepen, lighten } from '../../lib/shades'

const CLAW = 'M-5 -3C-7 7 -5 15 2 21C5 24 10 23 10 19C6 20 4 16 5 11C6 5 6 1 5 -3Z'

const between = (amount: number) =>
  WAVE_BACK.map(([x, y], index): Point => {
    const [faceX, faceY] = WAVE_FACE[index]
    return [x + (faceX - x) * amount, y + (faceY - y) * amount]
  })

const bandOf = (from: number, to: number) => closedPath([...between(from), ...between(to).reverse()])

const BODY = closedPath([...WAVE_BACK, ...[...WAVE_FACE].reverse()])
const LIP = openPath(WAVE_FACE.slice(0, 60))

const BANDS = [
  { d: bandOf(0.1, 0.2), fill: 'var(--st-a)' },
  { d: bandOf(0.27, 0.35), fill: lighten('--st-a', 40) },
  { d: bandOf(0.42, 0.53), fill: 'var(--st-a)' },
  { d: bandOf(0.6, 0.67), fill: lighten('--st-b', 60) },
  { d: bandOf(0.74, 0.84), fill: blend('--st-a', '--st-b', 45) },
  { d: bandOf(0.9, 0.95), fill: lighten('--st-b', 78) }
]

interface SceneBreakerProps {
  id: string
  fill: string
  breaker: Breaker
}

export function SceneBreaker({ id, fill, breaker }: SceneBreakerProps) {
  const { bubbles, claws, spray } = breaker

  return (
    <g id={id}>
      <path d={BODY} fill={fill} />
      {BANDS.map((band) => (
        <path key={band.d} d={band.d} fill={band.fill} />
      ))}
      <path d={LIP} stroke={deepen('--st-c', 76)} strokeWidth="3" fill="none" />
      <g fill={lighten('--st-a', 55)}>
        {claws.map(({ x, y, length, lean }, index) => (
          <path
            key={index}
            d={CLAW}
            transform={`translate(${tenths(x + 3)} ${tenths(y + 4)}) rotate(${lean}) scale(${tenths(length / 18)})`}
          />
        ))}
        {bubbles.map(({ x, y, radius }, index) => (
          <circle key={index} cx={tenths(x + 2)} cy={tenths(y + 4)} r={tenths(radius + 1)} />
        ))}
      </g>
      <g fill="white">
        {claws.map(({ x, y, length, lean }, index) => (
          <path
            key={index}
            d={CLAW}
            transform={`translate(${tenths(x)} ${tenths(y)}) rotate(${lean}) scale(${tenths(length / 19)})`}
          />
        ))}
        {bubbles.map(({ x, y, radius }, index) => (
          <circle key={index} cx={tenths(x)} cy={tenths(y)} r={tenths(radius)} />
        ))}
        {spray.map(({ x, y, radius }, index) => (
          <circle key={index} cx={x} cy={y} r={radius} />
        ))}
      </g>
    </g>
  )
}
