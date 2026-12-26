import type { Point } from '../geometry'
import { dark, join, many, pale, TAU, type Context } from './canvasTools'
import { between, clamp, easeInOut, phase } from './curves'
import { readColors, type Effect } from './scene'
import { dim, paintLayers } from './sceneLayers'

const DURATION = 2500

export const paperFlock: Effect = (scene) => {
  const { width, artHeight, avatar, center } = scene
  const { accents } = readColors(scene)
  const tones = accents.map((accent) => ({
    light: pale(accent, 82),
    top: pale(accent, 48),
    deep: accent,
    shade: dark(accent, 38)
  }))
  const unit = clamp(center.radius / 40, 0.8, 1.6)
  const lead = (life: number) => ({
    x: -0.25 * width - 60 + life * (width * 1.5 + 120),
    y: artHeight * (0.86 - life * 0.6 + Math.sin(life * TAU) * 0.17)
  })
  const night = dark(accents[2], 72)
  const wedges = Math.round(clamp(width / 85, 4, 8))
  const small = many(wedges, (wedge) => {
    const size = [13, 18, 15, 21][wedge % 4] * unit
    const high = [-0.05, 0.2, -0.24, 0.06][wedge % 4] * artHeight
    return many(5, (index) => {
      const row = Math.ceil(index / 2)
      const side = index % 2 ? 1 : -1
      return {
        at: 0.02 + (wedge / wedges) * 0.42,
        run: 0.5,
        size: size * between(0.9, 1.1),
        beat: between(24, 30),
        off: row * 0.7 + wedge,
        dx: -row * size * 2 + between(-3, 3),
        dy: high + side * row * size * 1.15 + between(-3, 3),
        tone: tones[wedge % 4],
        front: wedge % 4 === 3
      }
    })
  })
    .flat()
    .sort((a, b) => a.size - b.size)
  const big = many(4, (index) => ({
    at: 0.2 + index * 0.11,
    run: 0.36,
    dx: 0,
    dy: [-0.3, 0.2, -0.06, 0.26][index] * artHeight,
    size: between(36, 46) * unit,
    beat: 15,
    off: index * 2,
    tone: tones[(index + 1) % 4],
    front: true
  }))

  const bird = (
    context: Context,
    { size, tone, front }: (typeof small)[number],
    px: number,
    py: number,
    heading: number,
    flap: number
  ) => {
    const tip = -Math.sin(flap) * 1.25
    const face = (color: string, points: number[]) => {
      context.fillStyle = color
      context.beginPath()
      context.moveTo(points[0], points[1])
      for (let index = 2; index < points.length; index += 2) context.lineTo(points[index], points[index + 1])
      context.fill()
    }
    context.save()
    context.translate(px, py)
    context.rotate(heading)
    context.scale(size, size)
    context.save()
    context.rotate(-heading)
    context.translate(0.12, front ? 0.42 : 0.26)
    context.rotate(heading)
    context.fillStyle = 'rgb(0 0 0 / 0.26)'
    context.beginPath()
    ;[
      [1.28, -0.24],
      [0.95, -0.42],
      [0.42, -0.08],
      [0.02, tip * 0.92 - 0.18],
      [-0.32, -0.08],
      [-1.25, -0.38],
      [-1.1, 0.22],
      [-0.42, 0.1],
      [-0.42, tip],
      [0.5, -0.02]
    ].forEach(([cornerX, cornerY]) => context.lineTo(cornerX, cornerY))
    context.fill()
    context.restore()
    face(tone.shade, [0.42, -0.05, -0.32, -0.08, 0.02, tip * 0.92 - 0.18])
    face(tone.deep, [-0.2, 0, -1.25, -0.38, -0.95, 0.02])
    face(tone.shade, [-0.2, 0, -0.95, 0.02, -1.1, 0.22])
    face(tone.deep, [0.55, -0.02, -0.4, 0, 0.05, 0.3])
    face(tone.top, [0.5, -0.12, 0.95, -0.42, 0.42, 0.1])
    face(tone.deep, [0.95, -0.42, 1.28, -0.24, 0.84, -0.27])
    face(tone.light, [0.5, -0.02, 0.02, 0.06, -0.42, tip])
    face(tone.top, [0.02, 0.06, -0.45, 0, -0.42, tip])
    context.restore()
  }

  const draw = (front: boolean) => (context: Context, progress: number) => {
    if (!front)
      dim(
        context,
        scene,
        night,
        0.66 * easeInOut(phase(progress, 0, 0.2)) * (1 - easeInOut(phase(progress, 0.74, 0.98)))
      )
    for (const item of front ? [...small, ...big] : small) {
      if (item.front !== front) continue
      const life = phase(progress, item.at, item.at + item.run)
      if (life <= 0 || life >= 1) continue
      const spot = (part: number): Point => {
        const { x, y } = lead(part)
        return [x + item.dx + Math.sin(part * 9 + item.off) * 4, y + item.dy + Math.cos(part * 7 + item.off) * 4]
      }
      const [px, py] = spot(life)
      const [nx, ny] = spot(life + 0.01)
      bird(context, item, px, py, Math.atan2(ny - py, nx - px), progress * item.beat * 2 + item.off)
    }
  }

  const gust = avatar?.animate(
    {
      rotate: ['0deg', '0deg', '9deg', '6deg', '10deg', '-4deg', '0deg'],
      translate: ['0 0', '0 0', '5px -4px', '3px -2px', '6px -4px', '-2px 1px', '0 0'],
      offset: [0, 0.2, 0.36, 0.46, 0.58, 0.8, 0.94]
    },
    { duration: DURATION, easing: 'ease-in-out' }
  )
  return join(paintLayers(scene, DURATION, { back: draw(false), front: draw(true) }), gust)
}
