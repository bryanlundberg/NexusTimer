import { range, type Point } from '../../lib/geometry'
import { cachePlate } from '../../lib/plateCache'
import { compactLine, simplifyLine } from '../../lib/platePaths'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import type { PlateArtProps } from './types'

const TONES = [
  deepen('--st-a', 40),
  'var(--st-a)',
  'var(--st-c)',
  lighten('--st-a', 30),
  deepen('--st-c', 40),
  'var(--st-b)',
  lighten('--st-b', 40),
  'var(--st-d)'
]
const STROKE_STEPS = 6
const STEP_LENGTH = 4.6

const firstToneAt = (distance: number) => {
  if (distance < 0.42) return 6
  return distance < 1.1 ? 3.2 : 0.4
}

const buildStrokes = cachePlate((seed, width) => {
  const random = seededRandom(`current:${seed}`)
  const swirls = range(Math.max(3, Math.round(width / 120))).map((index, _, all) => ({
    x: ((index + 0.25 + random() * 0.5) / all.length) * width,
    y: 55 + random() * 110,
    size: 34 + random() * 26,
    way: random() > 0.4 ? 1 : -1
  }))
  const angleAt = (x: number, y: number) => {
    let flowX = 0.55
    let flowY = 0.35 * Math.sin(x / 50)
    for (const swirl of swirls) {
      const distance = Math.hypot(x - swirl.x, y - swirl.y) || 1
      const pull = 2.6 * Math.exp(-((distance / swirl.size) ** 2) / 1.6)
      flowX += (-(y - swirl.y) / distance) * pull * swirl.way
      flowY += ((x - swirl.x) / distance) * pull * swirl.way
    }
    return Math.atan2(flowY, flowX)
  }
  const paths = TONES.map(() => '')
  range(Math.round(width * 1.9)).forEach(() => {
    let x = random() * (width + 40) - 20
    let y = random() * 260 - 10
    const nearest = Math.min(...swirls.map((swirl) => Math.hypot(x - swirl.x, y - swirl.y) / swirl.size))
    const tone = Math.min(TONES.length - 1, Math.floor(firstToneAt(nearest) + random() * 2.8))
    const points: Point[] = [[x, y]]
    range(STROKE_STEPS).forEach(() => {
      const angle = angleAt(x, y)
      x += Math.cos(angle) * STEP_LENGTH
      y += Math.sin(angle) * STEP_LENGTH
      points.push([x, y])
    })
    paths[tone] += compactLine(simplifyLine(points, 0.5))
  })
  return paths
})

export function CurrentPlate({ seed, width }: PlateArtProps) {
  return (
    <PlateCanvas width={width}>
      <rect width={width} height="240" fill={deepen('--st-c', 62)} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.4">
        {buildStrokes(seed, width).map((d, index) => (
          <path key={TONES[index]} d={d} stroke={TONES[index]} />
        ))}
      </g>
    </PlateCanvas>
  )
}
