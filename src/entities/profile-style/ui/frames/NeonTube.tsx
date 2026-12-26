import { deepen, lighten, type AccentVar } from '../../lib/shades'

interface NeonTubeProps {
  d: string
  tone: AccentVar
  width?: number
  className: string
}

export function NeonTube({ d, tone, width = 3, className }: NeonTubeProps) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={deepen(tone, 62)} strokeWidth={width + 0.8} />
      <g className={className}>
        <path d={d} stroke={`var(${tone})`} strokeWidth={width * 3.4} opacity=".2" />
        <path d={d} stroke={lighten(tone, 15)} strokeWidth={width * 2.1} opacity=".38" />
        <path d={d} stroke={lighten(tone, 30)} strokeWidth={width} />
        <path d={d} stroke={lighten(tone, 88)} strokeWidth={width * 0.42} />
      </g>
    </g>
  )
}
