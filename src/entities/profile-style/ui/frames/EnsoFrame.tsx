import { polar, range } from '../../lib/geometry'
import { fixed, polyline } from '../../lib/ribbonPath'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import styles from './EnsoFrame.module.css'
import { FrameCanvas } from './FrameCanvas'
import type { LayeredFrameProps } from './types'

const LANES = 27

const SPLATTER = [
  [22, 105, 2.3],
  [14, 98, 1.2],
  [29, 113, 1.4],
  [107, 17, 1.9],
  [101, 10, 1],
  [113, 24, 1],
  [17, 109, 0.8],
  [116, 98, 1]
] as const

const bristleTone = (index: number) => {
  if (index % 9 === 4) return lighten('--st-a', 30)
  if (index % 9 === 7) return deepen('--st-a', 22)
  return 'var(--st-a)'
}

const bristlePath = (lane: number, from: number, to: number) => {
  const steps = Math.max(2, Math.ceil((to - from) / 9))
  return polyline(
    range(steps + 1).map((step) => {
      const angle = from + ((to - from) * step) / steps
      const progress = (angle - 200) / 330
      const spread = 14.5 - 4 * progress + 2.2 * Math.sin(progress * 9)
      return polar(44.4 + 1.4 * Math.sin(progress * 5) + progress * 2 + lane * spread, angle)
    })
  )
}

const buildBristles = () => {
  const random = seededRandom('enso8')
  return range(LANES).map((index) => {
    const lane = index / (LANES - 1)
    const bow = Math.sin(lane * Math.PI)
    const wetEnd = 330 + random() * 95 + bow * 40
    const stops = [wetEnd + 3 + random() * 10]
    range(3).forEach(() => {
      const previous = stops[stops.length - 1]
      stops.push(previous + 12 + random() * 34, previous + 50 + random() * 14)
    })
    const dryEnd = 478 + bow * 40 + random() * 30
    const wet = bristlePath(lane, 212 - bow * 13 + random() * 5, wetEnd)
    const thickness = 0.45 + random() * 0.5
    const dry = [0, 2, 4]
      .map((stop) => [stops[stop], Math.min(stops[stop + 1], dryEnd)])
      .filter(([from, to]) => to - from > 4)
      .map(([from, to], order) => ({
        path: bristlePath(lane, from, to),
        width: fixed(thickness * (1 - order * 0.2)),
        delay: `${120 + order * 160}ms`
      }))
    return { wet, dry, tone: bristleTone(index) }
  })
}

const BRISTLES = buildBristles()

export function EnsoFrame({ layer }: LayeredFrameProps) {
  if (layer === 'front') return null

  return (
    <FrameCanvas>
      <g fill="none" strokeLinecap="round">
        {BRISTLES.map(({ wet, dry, tone }) => (
          <g key={wet} stroke={tone}>
            <path className={styles.ink} d={wet} pathLength="1" strokeWidth="1.05" />
            {dry.map(({ path, width, delay }) => (
              <path
                key={delay}
                className={styles.ink}
                d={path}
                pathLength="1"
                strokeWidth={width}
                style={{ animationDelay: delay }}
              />
            ))}
          </g>
        ))}
      </g>
      <g fill="var(--st-a)">
        {SPLATTER.map(([x, y, radius]) => (
          <circle key={x} cx={x} cy={y} r={radius} className={styles.drop} />
        ))}
      </g>
    </FrameCanvas>
  )
}
