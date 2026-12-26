import { linePath, rounded, smoothPath } from './contour'
import { polar, polygon, range, type Point } from './geometry'

export const spineAngle = (progress: number) => 350 - progress * 273

export const spineRadius = (progress: number) =>
  52 + 5 * (1 - progress) ** 9 + 9 * progress ** 7 + Math.sin(progress * 15) * 0.9

const girth = (progress: number) =>
  progress < 0.35
    ? 5.6 + 2.2 * Math.sin((progress / 0.35) * (Math.PI / 2))
    : 7.8 * (1 - ((progress - 0.35) / 0.65) ** 1.9) + 0.8

export const onBody = (progress: number, across: number): Point =>
  polar(spineRadius(progress) + across * girth(progress), spineAngle(progress))

const bodyLine = (from: number, to: number, count: number, across: number) =>
  range(count).map((index) => onBody(from + ((to - from) * index) / (count - 1), across))

export const DRAGON_BODY = smoothPath([...bodyLine(0, 1, 34, 1), ...bodyLine(1, 0, 34, -1)])

export const DRAGON_BELLY = smoothPath([...bodyLine(0, 0.97, 34, -0.36), ...bodyLine(0.97, 0, 34, -1)])

export const DRAGON_SHEEN = smoothPath(bodyLine(0.02, 0.88, 26, 0.62), false)

export const DRAGON_PLATES = range(38)
  .map((index) => {
    const progress = 0.015 + index * 0.0245
    return linePath([onBody(progress, -0.36), onBody(progress + 0.008, -1)])
  })
  .join('')

export const DRAGON_SPIKES = range(25)
  .map((index) => {
    const progress = 0.03 + index * 0.0375
    const height = girth(progress) + 1.8 + (4.6 * girth(progress)) / 7.8
    const tip = polar(spineRadius(progress) + height, spineAngle(progress + 0.047))
    return polygon([onBody(progress, 0.86), tip, onBody(progress + 0.04, 0.86)])
  })
  .join('')

export const DRAGON_SCALES = range(3)
  .flatMap((row) =>
    range(32).map((index) => {
      const progress = 0.03 + (index + (row % 2) / 2) * 0.026
      const across = -0.16 + row * 0.32
      const bend = onBody(progress + 0.019, across)
      const end = onBody(progress, across + 0.17)
      return `${linePath([onBody(progress, across - 0.17)])}Q${bend.map((value) => rounded(value)).join(' ')} ${end.map((value) => rounded(value)).join(' ')}`
    })
  )
  .join('')

export const flamePath = (x: number, y: number, degrees: number, length: number, wide: number) => {
  const angle = (degrees * Math.PI) / 180
  const at = (along: number, across: number): Point => [
    x + Math.cos(angle) * along - Math.sin(angle) * across,
    y + Math.sin(angle) * along + Math.cos(angle) * across
  ]
  return smoothPath([
    at(0, -wide),
    at(length * 0.45, -wide * 1.15),
    at(length * 0.8, -wide * 0.1),
    at(length, wide * 0.9),
    at(length * 0.7, wide * 0.8),
    at(length * 0.35, wide * 0.9),
    at(0, wide)
  ])
}
