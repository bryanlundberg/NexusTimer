import { range } from '../../lib/geometry'
import { TURN, tenths } from '../../lib/sceneShapes'
import { deepen, lighten, type AccentVar } from '../../lib/shades'

const GILLS = range(33)
  .map((index) => {
    const angle = (index / 32) * TURN
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    return `M${tenths(cos * 13)} ${tenths(4 + sin * 3)}L${tenths(cos * 88)} ${tenths(4 + sin * 19)}`
  })
  .join('')

const SPOTS = [
  [-52, -30, 9, 7],
  [-22, -56, 13, 8],
  [22, -34, 15, 11],
  [55, -46, 8, 6],
  [70, -16, 8, 7],
  [-76, -8, 6, 6],
  [-18, -20, 6, 5],
  [8, -72, 8, 3.5],
  [44, -14, 5, 4]
]

interface SceneShroomCapProps {
  id: string
  body: AccentVar
  light: AccentVar
}

export function SceneShroomCap({ id, body, light }: SceneShroomCapProps) {
  return (
    <>
      <radialGradient id={`${id}cap`} cx=".5" cy="1" r=".95" fx=".5" fy="1">
        <stop stopColor={lighten(light, 40)} />
        <stop offset=".34" stopColor={lighten(body, 14)} />
        <stop offset=".68" stopColor={deepen(body, 24)} />
        <stop offset="1" stopColor={deepen('--st-c', 50)} />
      </radialGradient>
      <radialGradient id={`${id}under`}>
        <stop offset=".1" stopColor="white" />
        <stop offset=".5" stopColor={lighten(light, 55)} />
        <stop offset="1" stopColor={`var(${light})`} />
      </radialGradient>
      <g id={id}>
        <path
          d="M-19 34C-28 44 -31 52 -28 58C-20 52 -14 62 -7 56C0 64 8 54 14 60C20 52 26 56 30 54C28 46 24 40 18 34Z"
          fill={lighten(light, 58)}
          stroke={deepen(body, 30)}
          strokeWidth="1.5"
        />
        <ellipse cy="4" rx="97" ry="22" fill={`url(#${id}under)`} />
        <path d={GILLS} stroke={deepen(body, 25)} strokeWidth="1.7" opacity=".75" />
        <path
          d="M-100 5C-104 -44 -54 -84 2 -84C58 -84 104 -42 100 5C92 16 82 -2 70 -3C58 -4 54 -10 40 -8C24 -6 14 -12 0 -10C-16 -8 -28 -13 -42 -8C-58 -4 -64 -8 -74 -1C-84 5 -92 16 -100 5Z"
          fill={`url(#${id}cap)`}
        />
        <path
          d="M-100 5C-92 16 -84 5 -74 -1C-64 -8 -58 -4 -42 -8C-28 -13 -16 -8 0 -10C14 -12 24 -6 40 -8C54 -10 58 -4 70 -3C82 -2 92 16 100 5"
          fill="none"
          stroke={lighten(light, 75)}
          strokeWidth="2.6"
        />
        <g fill={lighten(light, 74)}>
          {SPOTS.map(([x, y, radiusX, radiusY]) => (
            <ellipse
              key={x}
              cx={x}
              cy={y}
              rx={radiusX}
              ry={radiusY}
              transform={`rotate(${tenths(x * 0.5)} ${x} ${y})`}
            />
          ))}
        </g>
        <path
          d="M-88 -26C-76 -58 -44 -74 -12 -78"
          fill="none"
          stroke="white"
          strokeWidth="4"
          strokeLinecap="round"
          opacity=".6"
        />
      </g>
    </>
  )
}
