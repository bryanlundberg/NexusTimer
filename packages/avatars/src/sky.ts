import type { AvatarEffect, AvatarOrb, AvatarTime } from '@nexustimer/contracts'
import { mix } from './color'
import { ABSOLUTE, DIAGONAL, DOWN } from './paint'
import type { Brush, Scene } from './scene'
import { cloud, glow, seeded } from './scenery'
import { circle, dots, group, rect, shape } from './shapes'

const SKIES: Record<AvatarTime, readonly string[]> = {
  dawn: ['#6f86dc', '#e3a2cf', '#ffc9b4', '#fff0cf'],
  day: ['#2489d6', '#62bfee', '#bfeaf6', '#f2fbf0'],
  sunset: ['#3a1f6e', '#c2457f', '#ff9d5c', '#ffd58a'],
  night: ['#080d32', '#142a63', '#26558c', '#5689ad']
}

const SPACE: Record<AvatarTime, readonly string[]> = {
  dawn: ['#9a559f', '#432471', '#150c3a'],
  day: ['#2b78bd', '#143f86', '#081a46'],
  sunset: ['#b04560', '#521a55', '#1b0a32'],
  night: ['#4b2f9c', '#23155c', '#0c0828']
}

const NEBULA: Record<AvatarTime, readonly [string, string]> = {
  dawn: ['#ff9fc0', '#8f6bff'],
  day: ['#46e0e0', '#5a7bff'],
  sunset: ['#ff9a4a', '#e0408a'],
  night: ['#e0489a', '#3f8bff']
}

const SUNS: Record<AvatarTime, readonly [string, string]> = {
  dawn: ['#fffbe8', '#ffc2a0'],
  day: ['#ffffff', '#ffe685'],
  sunset: ['#fff7cf', '#ffb055'],
  night: ['#fff2b0', '#ff9a6a']
}

const CLOUDS: Record<AvatarTime, string> = { dawn: '#fff0ee', day: '#ffffff', sunset: '#ffc4a8', night: '#6f86b8' }

export function drawSky({ sky, space, time: ownTime }: Scene, { linear, radial, time }: Brush) {
  if (space) {
    const [inner = '#000000', middle = inner, outer = middle] = time === ownTime ? sky : SPACE[time]
    const fill = radial(
      [
        [0, inner],
        [0.55, middle],
        [1, outer]
      ],
      'cx=".35" cy=".3" r=".85"'
    )
    return rect(0, 0, 128, 128, fill)
  }
  const colors = time === ownTime ? sky : SKIES[time]
  const fill = linear(
    colors.map((color, i) => [+(i / (colors.length - 1)).toFixed(2), color]),
    `x1="0" y1="0" x2="0" y2="100" ${ABSOLUTE}`
  )
  return rect(0, 0, 128, 128, fill)
}

function drawSun({ orb, time: ownTime }: Scene, brush: Brush) {
  const { x, y, r, sun, striped } = orb
  const [top, bottom] = (brush.time === ownTime && sun) || SUNS[brush.time]
  const fill = brush.linear(
    [
      [0, top],
      [1, bottom]
    ],
    DOWN
  )
  const halo = glow(brush, x, y, r * (striped ? 1.9 : 2.7), mix(top, bottom, 0.6), 0.65)
  if (!striped) return halo + circle(x, y, r, fill)

  const gaps = Array.from({ length: 6 }, (_, i) => rect(x - r, y + 2 + i * 6, r * 2, 6 - 1 - i * 0.6, fill))
  const upper = rect(x - r, y - r, r * 2, r + 1, fill)
  const clipped = `<circle cx="${x}" cy="${y}" r="${r}"/>`
  return halo + brush.clip(clipped, upper + gaps.join(''))
}

const LARGEST_MOON = 19

function drawMoon({ orb: { x, y, r: size } }: Scene, brush: Brush) {
  const r = Math.min(size, LARGEST_MOON)
  const fill = brush.linear(
    [
      [0, '#ffffff'],
      [1, '#ffe9bd']
    ],
    DIAGONAL
  )
  const craters = dots(
    [
      [x - r * 0.3, y - r * 0.2, r * 0.24],
      [x + r * 0.35, y + r * 0.3, r * 0.18],
      [x + r * 0.2, y - r * 0.5, r * 0.12]
    ],
    '#d6bfae',
    0.6
  )
  return glow(brush, x, y, r * 2.8, '#ffeec0', 0.45) + circle(x, y, r, fill) + craters
}

export function drawOrb(scene: Scene, brush: Brush, orb: AvatarOrb) {
  if (orb === 'none') return ''
  return orb === 'sun' ? drawSun(scene, brush) : drawMoon(scene, brush)
}

function drawStars(count: number, bottom: number) {
  const next = seeded(35_648)
  return Array.from({ length: count }, () => {
    const big = next() < 0.14
    return circle(
      next() * 128,
      next() * bottom,
      big ? 1.15 : 0.35 + next() * 0.45,
      '#fff',
      big ? 0.95 : 0.4 + next() * 0.5
    )
  }).join('')
}

function drawMeteor({ meteor: [dx, dy] = [0, 0] }: Scene, { linear }: Brush) {
  const tail = linear(
    [
      [0, '#ffffff', 0],
      [1, '#ffffff', 0.95]
    ],
    `x1="112" y1="8" x2="80" y2="27" ${ABSOLUTE}`
  )
  const streak = shape('M112 7.5L78.6 25.2L81 29.4Z', tail) + circle(80, 27.3, 2.4, '#fff')
  return drawStars(12, 60) + group(`translate(${dx} ${dy})`, streak)
}

function drawNebula(brush: Brush) {
  const [warm, cold] = NEBULA[brush.time]
  return glow(brush, 108, 96, 50, warm, 0.7) + glow(brush, 20, 24, 44, cold, 0.65)
}

export function drawSkyEffect(scene: Scene, brush: Brush, effect: AvatarEffect) {
  const always = scene.space ? drawNebula(brush) + drawStars(effect === 'stars' ? 90 : 38, 128) : ''
  if (effect === 'meteor') return always + drawMeteor(scene, brush)
  if (scene.space) return effect === 'clouds' ? drawNebula(brush) + always : always
  if (effect === 'stars') return drawStars(50, 76)
  if (effect === 'clouds')
    return scene.clouds.map(([x, y, scale]) => cloud(x, y, scale, CLOUDS[brush.time], 0.8)).join('')
  return ''
}

export function drawSnow() {
  const next = seeded(9_151)
  return Array.from({ length: 34 }, () =>
    circle(next() * 128, next() * 128, 0.8 + next() * 1.3, '#fff', 0.65 + next() * 0.3)
  ).join('')
}

export function drawVignette({ radial }: Brush) {
  const fill = radial(
    [
      [0.72, '#05031a', 0],
      [1, '#05031a', 0.35]
    ],
    `cx="64" cy="62" r="84" ${ABSOLUTE}`
  )
  return rect(0, 0, 128, 128, fill)
}
