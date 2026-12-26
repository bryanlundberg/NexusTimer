import { tenths } from '../../lib/sceneShapes'
import { deepen, lighten } from '../../lib/shades'

const SPINES = [
  'translate(-44 -29) rotate(-34) scale(0.6)',
  'translate(-14 -44) rotate(-20) scale(0.8)',
  'translate(22 -53) rotate(-9) scale(1)',
  'translate(62 -58) rotate(0) scale(1.25)'
]

export interface DragonEyeFills {
  clip: string
  iris: string
  glow: string
  brow: string
}

interface SceneDragonEyeProps {
  x: number
  side: number
  lean: number
  slit: number
  fibers: string
  outline: string
  fills: DragonEyeFills
}

export function SceneDragonEye({ x, side, lean, slit, fibers, outline, fills }: SceneDragonEyeProps) {
  return (
    <g transform={`translate(${tenths(x)} 82) scale(${side * 1.05} 1.05) rotate(${tenths(-lean)})`}>
      <ellipse rx="112" ry="74" fill={fills.glow} />
      <path d="M-78 12C-52 -40 14 -54 84 -34C62 26 14 48 -28 38C-52 33 -68 24 -78 12Z" fill={deepen('--st-c', 88)} />
      <g clipPath={fills.clip}>
        <rect x="-70" y="-50" width="140" height="100" fill={deepen('--st-d', 60)} />
        <circle cx="-2" cy="-3" r="35" fill={fills.iris} />
        <path d={fibers} stroke={deepen('--st-d', 45)} strokeWidth="1.1" opacity=".75" />
        <path
          d={`M-2 -35Q${tenths(slit - 2)} -3 -2 29Q${tenths(-slit - 2)} -3 -2 -35Z`}
          fill="black"
          stroke={lighten('--st-b', 60)}
          strokeWidth="1"
          transform={`rotate(${tenths(lean)} -2 -3)`}
        />
        <path d="M-60 5C-38 -25 6 -36 58 -19L58 -8C10 -24 -34 -14 -60 14Z" fill="black" opacity=".6" />
        <ellipse cx="-14" cy="-13" rx="6" ry="4" fill="white" transform="rotate(-24 -14 -13)" />
        <circle cx="9" cy="9" r="2.2" fill="white" opacity=".8" />
      </g>
      <path d={outline} fill="none" stroke={lighten('--st-b', 25)} strokeWidth="1.6" />
      <path
        d="M-88 14C-62 -40 6 -62 112 -66C92 -48 88 -38 84 -28C30 -44 -30 -34 -60 4C-68 14 -80 20 -88 14Z"
        fill={fills.brow}
        stroke={lighten('--st-b', 40)}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {SPINES.map((transform) => (
        <path
          key={transform}
          transform={transform}
          d="M-13 6C-8 -4 4 -16 24 -24C17 -10 16 0 13 8C4 3 -4 3 -13 6Z"
          fill={fills.brow}
          stroke={lighten('--st-b', 45)}
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      ))}
      <path
        d="M-70 18C-50 42 -10 52 34 34C10 38 -36 38 -58 14Z"
        fill={deepen('--st-a', 40)}
        stroke={lighten('--st-a', 30)}
        strokeWidth="1.2"
      />
    </g>
  )
}
