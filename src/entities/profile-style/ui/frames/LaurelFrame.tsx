import { polar, polygon, range } from '../../lib/geometry'
import { darken, lighten } from '../../lib/shades'
import styles from './frames.module.css'

const LEAVES = 7

const SIDES = ([1, -1] as const).flatMap((side) =>
  range(LEAVES).map((index) => {
    const base = 168 - index * 20.5
    const reach = 25 - index * 0.6
    const degrees = (value: number) => side * value
    const outer = 59.5 + (index === LEAVES - 1 ? 1.5 : 0)
    const mix = Math.round((index / (LEAVES - 1)) * 100)
    return {
      index,
      mix,
      upper: polygon([
        polar(46, degrees(base)),
        polar(53.5, degrees(base - reach * 0.18)),
        polar(outer, degrees(base - reach * 0.62)),
        polar(outer - 1.5, degrees(base - reach))
      ]),
      lower: polygon([
        polar(46, degrees(base)),
        polar(outer - 1.5, degrees(base - reach)),
        polar(50, degrees(base - reach * 0.66)),
        polar(46.2, degrees(base - reach * 0.34))
      ])
    }
  })
)

export function LaurelFrame() {
  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      {SIDES.map(({ index, mix, upper, lower }) => (
        <g key={upper} className={styles.leaf} style={{ animationDelay: `${index * 45}ms` }}>
          <path d={upper} fill={`color-mix(in oklab, ${lighten('--st-b', 12)}, ${lighten('--st-a', 24)} ${mix}%)`} />
          <path d={lower} fill={`color-mix(in oklab, ${darken('--st-b', 30)}, ${darken('--st-a', 22)} ${mix}%)`} />
        </g>
      ))}
      <path d="M60 101L69 110L60 119L51 110Z" fill="var(--st-body)" />
      <path d="M60 103.6L66.4 110L60 116.4L53.6 110Z" fill="var(--st-a)" />
      <path d="M60 103.6L66.4 110H53.6Z" fill={lighten('--st-a', 40)} />
    </svg>
  )
}
