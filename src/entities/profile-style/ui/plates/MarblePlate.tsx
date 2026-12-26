import { range, type Point } from '../../lib/geometry'
import { cachePlate } from '../../lib/plateCache'
import { compactLine, simplifyLine } from '../../lib/platePaths'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const TONES = [
  'var(--st-a)',
  deepen('--st-c', 62),
  'var(--st-b)',
  deepen('--st-a', 55),
  'var(--st-c)',
  lighten('--st-d', 45),
  deepen('--st-a', 28),
  deepen('--st-c', 35)
]
const VEIN = lighten('--st-b', 80)

const buildBands = cachePlate((seed, width) => {
  const random = seededRandom(`marble:${seed}`)
  const whirls = range(Math.round(width / 52)).map((index, _, all) => ({
    x: ((index + random()) / all.length) * width,
    y: 40 + random() * 160,
    size: 26 + random() * 44,
    turn: (random() > 0.5 ? 1 : -1) * (1.3 + random() * 1.7)
  }))
  const phase = random() * 6
  const sway = random() * 6
  const stir = (from: Point) =>
    whirls.reduce<Point>(([x, y], whirl) => {
      const [dx, dy] = [x - whirl.x, y - whirl.y]
      const angle = whirl.turn * Math.exp(-(dx ** 2 + dy ** 2) / whirl.size ** 2)
      return [
        whirl.x + dx * Math.cos(angle) - dy * Math.sin(angle),
        whirl.y + dx * Math.sin(angle) + dy * Math.cos(angle)
      ]
    }, from)
  const firstTone = Math.floor(random() * TONES.length)
  let height = -70

  return range(50).map((band) => {
    height += band % 3 === 2 ? 1.4 + random() * 1.4 : 3 + random() ** 1.5 * 15
    const top = height
    const points = range(Math.ceil((width + 160) / 2.5)).map((step) => {
      const x = step * 2.5 - 80
      return stir([x, top + x * 0.05 + 15 * Math.sin(x / 74 + phase) + 6 * Math.sin(x / 31 + sway + band * 0.12)])
    })
    return {
      d: `${compactLine(simplifyLine(points, 0.45))}V420H-90Z`,
      tone: band % 3 === 1 ? VEIN : TONES[(firstTone + Math.floor((band * 2) / 3)) % TONES.length]
    }
  })
})

export function MarblePlate({ seed, width }: PlateArtProps) {
  return (
    <PlateCanvas width={width}>
      <rect width={width} height="240" fill={deepen('--st-c', 55)} />
      {buildBands(seed, width).map(({ d, tone }, band) => (
        <path key={band} d={d} fill={tone} />
      ))}
    </PlateCanvas>
  )
}
