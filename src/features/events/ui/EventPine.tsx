import { pineTiers } from '@/features/events/lib/winterScene'

const SHADES = {
  far: ['#5f8479', '#6b9086'],
  mid: ['#1f5a40', '#276b4c'],
  near: ['#0f3d29', '#154a31']
} as const

type EventPineProps = {
  x: number
  base: number
  size: number
  shade: keyof typeof SHADES
}

export function EventPine({ x, base, size, shade }: EventPineProps) {
  const [dark, light] = SHADES[shade]

  return (
    <g>
      <ellipse cx={x + size * 0.06} cy={base + 2} rx={size * 0.34} ry={size * 0.045} fill="#b9cbe0" opacity={0.6} />
      <rect x={x - size * 0.035} y={base - size * 0.09} width={size * 0.07} height={size * 0.1} fill="#5a3820" />
      {pineTiers(x, base, size).map((tier, i) => (
        <g key={i}>
          <path d={tier.body} fill={i % 2 ? light : dark} />
          <path d={tier.rim} fill="#eef4fb" />
          <path d={tier.cap} fill="#ffffff" />
        </g>
      ))}
    </g>
  )
}
