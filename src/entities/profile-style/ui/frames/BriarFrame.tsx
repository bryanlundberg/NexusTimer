import { smoothPath } from '../../lib/contour'
import { INK } from '../../lib/contourInk'
import { polar, polygon, range } from '../../lib/geometry'
import { deepen, lighten } from '../../lib/shades'
import { BriarLeaf } from './BriarLeaf'
import { BriarRose } from './BriarRose'
import { FrameCanvas } from './FrameCanvas'
import type { LayeredFrameProps } from './types'

const CROSSINGS = 10

const strand = (phase: number, from: number, to: number) =>
  smoothPath(
    range(Math.round((to - from) / 4) + 1).map((index) => {
      const degrees = from + index * 4
      return polar(49 + 3.4 * Math.sin((degrees / 180) * Math.PI * (CROSSINGS / 2) + phase), degrees)
    }),
    false
  )

const STRANDS = [
  { d: strand(0, 0, 360), shaded: false },
  { d: strand(Math.PI, 0, 360), shaded: true },
  ...range(CROSSINGS).map((index) => ({
    d: strand((index % 2) * Math.PI, index * 36 - 12, index * 36 + 12),
    shaded: index % 2 === 1
  }))
]

const THORNS = range(20)
  .map((index) => {
    const degrees = index * 18 + 5
    return polygon([polar(51, degrees - 4), polar(59.6, degrees + 5), polar(51, degrees + 3)])
  })
  .join('')

export function BriarFrame({ layer }: LayeredFrameProps) {
  if (layer === 'back') {
    return (
      <FrameCanvas>
        <path d={THORNS} fill={lighten('--st-c', 30)} stroke={INK} strokeWidth=".9" strokeLinejoin="round" />
        <g fill="none">
          {STRANDS.map(({ d, shaded }) => (
            <g key={d}>
              <path d={d} stroke={INK} strokeWidth="5.4" />
              <path d={d} stroke={shaded ? deepen('--st-c', 32) : 'var(--st-c)'} strokeWidth="3.5" />
              <path d={d} stroke={lighten('--st-c', 45)} strokeWidth=".9" transform="translate(-.5 -.7)" />
            </g>
          ))}
        </g>
        <BriarLeaf degrees={196} radius={52} turn={-60} size={0.9} delay={60} />
        <BriarLeaf degrees={226} radius={62} turn={4} size={0.95} delay={0} />
        <BriarLeaf degrees={262} radius={56} turn={24} size={0.85} delay={90} />
        <BriarLeaf degrees={280} radius={51} turn={52} size={0.95} delay={160} />
        <BriarLeaf degrees={62} radius={52} turn={58} size={0.95} delay={260} />
        <BriarLeaf degrees={26} radius={52} turn={-56} size={0.95} delay={220} />
        <BriarLeaf degrees={46} radius={56} turn={-4} size={0.8} delay={300} />
      </FrameCanvas>
    )
  }

  return (
    <FrameCanvas>
      <BriarRose x={36} y={106} size={1} turn={20} tone="--st-b" delay={120} />
      <BriarRose x={6} y={65} size={0.92} turn={-30} tone="--st-d" delay={220} />
      <BriarRose x={15} y={90} size={1.5} turn={0} tone="--st-a" delay={0} />
      <BriarRose x={97} y={22} size={1.3} turn={50} tone="--st-a" delay={320} />
      <BriarRose x={112} y={43} size={0.8} turn={10} tone="--st-b" delay={420} />
    </FrameCanvas>
  )
}
