import { polar, range, type Point } from '../../lib/geometry'
import { coords, fixed } from '../../lib/ribbonPath'
import { seededRandom } from '../../lib/seeded-random'
import { lighten } from '../../lib/shades'
import styles from './FlamesFrame.module.css'
import { FrameCanvas } from './FrameCanvas'
import type { LayeredFrameProps } from './types'

const HIGHEST_TIP = -13

const tongues = (count: number, height: number, spread: number, seed: string) => {
  const random = seededRandom(seed)
  return range(count)
    .map((index) => {
      const angle = (index / count) * 360 + (random() - 0.5) * 6
      const radians = (angle * Math.PI) / 180
      const upward = (1 + Math.cos(radians)) / 2
      const length = height * (0.34 + 0.66 * upward) * (index % 2 ? 0.72 : 1) * (0.85 + random() * 0.3)
      const [baseX, baseY] = polar(43, angle)
      const tip: Point = [
        baseX + Math.sin(radians) * 0.62 * length,
        Math.max(HIGHEST_TIP, baseY - (0.45 + 0.55 * upward) * length * 1.05)
      ]
      const sway = (random() > 0.5 ? 1 : -1) * length * (0.2 + random() * 0.16)
      const start = polar(40, angle - spread)
      const end = polar(40, angle + spread)
      const toward = (from: Point, amount: number, shift: number): Point => [
        from[0] + (tip[0] - from[0]) * amount + shift,
        from[1] + (tip[1] - from[1]) * amount
      ]
      const rise = `${coords(toward(start, 0.45, -sway - 1))} ${fixed(tip[0] + sway * 0.9)} ${fixed(tip[1] + length * 0.42)}`
      const fall = `${fixed(tip[0] + sway * 0.55 + length * 0.12)} ${fixed(tip[1] + length * 0.5)} ${coords(toward(end, 0.4, -sway * 0.5 + 1.5))}`
      return `M${coords(start)}C${rise} ${coords(tip)}C${fall} ${coords(end)}Z`
    })
    .join('')
}

const spark = (x: number, y: number, size: number) => {
  const top = `${x} ${fixed(y - size * 2)}`
  return `M${top}Q${fixed(x + size * 1.5, 2)} ${y} ${x} ${fixed(y + size)}Q${fixed(x - size * 1.4, 2)} ${y} ${top}Z`
}

const OUTER =
  tongues(17, 41, 15, 'g1') + spark(16, 7, 2.2) + spark(103, 5, 2.6) + spark(-1, 32, 1.8) + spark(121, 29, 2)
const MIDDLE = tongues(17, 30, 13, 'g2') + spark(31, -4, 1.5) + spark(112, 18, 1.5)
const INNER = tongues(15, 18, 12, 'g3')
const CORE = tongues(13, 9.5, 12, 'g4')

export function FlamesFrame({ layer }: LayeredFrameProps) {
  if (layer === 'front') return null

  return (
    <FrameCanvas>
      <path className={styles.fire} d={OUTER} fill="var(--st-c)" />
      <path className={`${styles.fire} ${styles.counter}`} d={MIDDLE} fill="var(--st-a)" />
      <path className={`${styles.fire} ${styles.quick}`} d={INNER} fill="var(--st-b)" />
      <path className={`${styles.fire} ${styles.counter}`} d={CORE} fill={lighten('--st-b', 60)} />
      <circle cx="60" cy="60" r="44.2" fill={lighten('--st-b', 60)} />
    </FrameCanvas>
  )
}
