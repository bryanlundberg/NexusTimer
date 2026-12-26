import { range, type Point } from './geometry'
import { closedPath, openPath, smoothPoints, tenths } from './sceneShapes'
import { seededRandom } from './seeded-random'

type Hue = 0 | 1

export type Shroom = ReturnType<typeof buildGrove>['shrooms'][number]

const SPORE_SIZES = [
  { size: 2, halo: 5.2, spacing: 13 },
  { size: 3.2, halo: 8.32, spacing: 24 },
  { size: 5.4, halo: 14.04, spacing: 60 }
]

const shapeStem = (x: number, y: number, width: number, lean: number, foot: number) => {
  const stem = smoothPoints([
    [x, y],
    [x + (foot - x) * 0.1 - lean, y + 50 * (width / 100)],
    [foot, 262]
  ])
  const shifted = (amount: number) =>
    stem.map(([stemX, stemY], index): Point => {
      const thickness = width * (0.1 + 0.09 * (index / 16) ** 2)
      return [stemX + amount * thickness, stemY]
    })
  return {
    stem: closedPath([...shifted(-1), ...shifted(1).reverse()]),
    grain: [-0.45, 0.05, 0.5].map((amount) => openPath(shifted(amount))).join('')
  }
}

export const buildGrove = (seed: string, width: number) => {
  const random = seededRandom(`shrooms:${seed}`)
  const center = width / 2
  const isWide = width > 500
  const flip = random() > 0.5 ? 1 : -1

  const farCount = isWide ? 15 : 7
  const distant = range(farCount).map((index) => {
    const x = ((index + 0.2 + random() * 0.6) / farCount) * width
    const y = 40 + random() * 80
    const size = 26 + random() * 26
    const at = (pointX: number, pointY: number) => `${tenths(pointX)} ${tenths(pointY)}`
    const dome = `C${at(x - size * 0.8, y - size * 1.1)} ${at(x + size * 0.8, y - size * 1.1)} ${at(x + size, y + 6)}`
    return {
      stem: `M${at(x, y)}Q${at(x + 9, y + 90)} ${tenths(x - 4)} 250`,
      thickness: tenths(size * 0.2),
      cap: `M${at(x - size, y + 6)}${dome}Q${at(x, y + 16)} ${at(x - size, y + 6)}Z`
    }
  })

  const grow = (offset: number, top: number, size: number, tilt: number, footOffset: number, hue: Hue) => {
    const x = center + flip * offset + (random() - 0.5) * 10
    const y = top + random() * 8
    const lean = tilt * flip
    return { x, y, width: size, lean, hue, ...shapeStem(x, y, size, lean, center + flip * footOffset) }
  }
  const shrooms = [
    ...(isWide
      ? [
          grow(-392, 74, 104, -4, -404, 0),
          grow(-290, 128, 56, 7, -300, 1),
          grow(388, 52, 92, 5, 408, 1),
          grow(300, 118, 64, -6, 318, 0),
          grow(452, 134, 52, 6, 446, 0),
          grow(-468, 150, 46, -5, -462, 1)
        ]
      : []),
    grow(112, 112, 46, 8, 128, 0),
    grow(-94, 138, 40, -7, -106, 1),
    grow(-126, 70, 86, -7, -146, 0),
    grow(146, 54, 74, 8, 166, 1)
  ]

  const beamCount = isWide ? 9 : 4
  const beams = range(beamCount).map((index) => {
    const x = ((index + random()) / beamCount) * width + 50
    const size = 14 + random() * 24
    return {
      d: `M${tenths(x)} -10h${tenths(size)}L${tenths(x + size - 60)} 230h${tenths(-size * 2.4)}Z`,
      opacity: tenths(0.4 + random() * 0.5)
    }
  })

  const spores = SPORE_SIZES.map(({ size, halo, spacing }) => ({
    size,
    halo,
    d: range(Math.round(width / spacing))
      .map(() => `M${tenths(random() * width)} ${tenths(random() * 200)}h0`)
      .join('')
  }))

  const grass = range(Math.round(width / 7.5))
    .map((index) => {
      const x = index * 7.5 + random() * 7
      const height = 12 + random() * 32
      const bend = (random() - 0.5) * 22
      const rise = `Q${tenths(x)} ${tenths(240 - height * 0.6)} ${tenths(x + bend)} ${tenths(240 - height)}`
      const fall = `Q${tenths(x + 3)} ${tenths(240 - height * 0.5)} ${tenths(x + 4)} 244`
      return `M${tenths(x - 4)} 244${rise}${fall}Z`
    })
    .join('')

  return { distant, shrooms, beams, spores, grass }
}
