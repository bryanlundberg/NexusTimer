import { clear, dark, dot, join, many, pale, TAU, type Context } from './canvasTools'
import { between, clamp, easeIn, easeInOut, easeOut, overshoot, phase } from './curves'
import { readColors, type Effect } from './scene'
import { dim, paintLayers } from './sceneLayers'

const DURATION = 2800
const STEP = 3

export const bloom: Effect = (scene) => {
  const { width, avatar, center } = scene
  const { x, y, radius, outer } = center
  const { accents } = readColors(scene)
  const unit = clamp(radius / 40, 0.8, 1.6)
  const stems = [accents[2], dark(accents[2], 30)]
  const night = dark(accents[2], 74)
  const flowers = [accents[0], accents[3], accents[1]]

  const vine = (from: number, side: number, long: number, order: number) => {
    const points: number[][] = []
    let heading = from
    let px = x + Math.cos(from) * outer * 0.75
    let py = y + Math.sin(from) * outer * 0.75
    const count = Math.round(long / STEP)
    const off = between(0, TAU)
    for (let index = 0; index <= count; index++) {
      points.push([px, py, heading])
      const part = index / count
      const goal = Math.cos(from) >= 0 ? 0 : Math.PI
      heading +=
        Math.sin(goal - heading) * 0.045 +
        Math.cos(index * 0.13 + off) * 0.055 +
        (part > 0.78 ? side * 0.17 * ((part - 0.78) / 0.22) : 0)
      px += Math.cos(heading) * STEP
      py += Math.sin(heading) * STEP
    }
    const nodes = many(Math.floor(count / 5) - 1, (index) => ({
      at: (index + 1) * 5,
      side: index % 2 ? 1 : -1,
      size: between(10, 14) * unit,
      flower: index % 6 === 4
    }))
    return { points, nodes, order, end: between(15, 19) * unit, tone: order % 3 }
  }
  const reach = clamp(width * 0.42, 95, 470)
  const vines = many(10, (index) => {
    const right = index % 2 ? 1 : -1
    const lean = [-1.3, -0.85, -0.4, 0.05, 0.5][Math.floor(index / 2)] + between(-0.1, 0.1)
    const from = right > 0 ? lean : Math.PI - lean
    return vine(from, right * (index % 4 < 2 ? -1 : 1), reach * between(0.7, 1.15), index)
  })
  const wreath = many(12, (index) => ({
    angle: (index / 12) * TAU,
    size: (index % 2 ? 11 : 16) * unit,
    tone: index % 3,
    at: 0.04 + (index % 5) * 0.02
  }))
  const loose = many(clamp(width / 8, 30, 80), (index) => ({
    from: between(-1, 1) * reach,
    y: between(0, scene.artHeight * 0.8),
    at: between(0.62, 0.74),
    size: between(3, 6) * unit,
    drift: between(-40, 40),
    turn: between(-5, 5),
    tone: flowers[index % 3]
  }))

  const petal = (context: Context, size: number) => {
    context.beginPath()
    context.moveTo(0, 0)
    context.bezierCurveTo(size * 0.3, -size * 0.62, size * 1.05, -size * 0.6, size, 0)
    context.bezierCurveTo(size * 1.05, size * 0.6, size * 0.3, size * 0.62, 0, 0)
    context.fill()
  }
  const sprites = flowers.map((tone, kind) => {
    const sheet = document.createElement('canvas')
    sheet.width = sheet.height = 160
    const context = sheet.getContext('2d')
    if (!context) return sheet
    context.translate(80, 80)
    context.shadowColor = 'rgb(0 0 0 / 0.45)'
    const heart = flowers[(kind + 1) % 3]
    const layer = (count: number, size: number, shift: number, inner: string, outerTone: string) => {
      const fill = context.createRadialGradient(0, 0, size * 0.15, 0, 0, size)
      fill.addColorStop(0, inner)
      fill.addColorStop(0.55, tone)
      fill.addColorStop(1, outerTone)
      for (let index = 0; index < count; index++) {
        context.save()
        context.rotate(((index + shift) / count) * TAU)
        context.shadowBlur = 9
        context.fillStyle = fill
        petal(context, size)
        context.shadowBlur = 0
        context.strokeStyle = clear(dark(tone, 55), 55)
        context.lineWidth = 2
        context.beginPath()
        context.moveTo(size * 0.3, 0)
        context.quadraticCurveTo(size * 0.5, size * 0.05, size * 0.72, 0)
        context.stroke()
        context.restore()
      }
    }
    layer(5, 72, 0, dark(tone, 70), dark(tone, 12))
    layer(5, 54, 0.5, dark(tone, 60), pale(tone, 55))
    context.shadowBlur = 6
    context.fillStyle = dark(heart, 35)
    dot(context, 0, 0, 14)
    context.shadowBlur = 0
    many(9, (index) => {
      context.fillStyle = pale(heart, index ? 45 : 80)
      dot(
        context,
        index ? Math.cos((index / 8) * TAU) * 10 : 0,
        index ? Math.sin((index / 8) * TAU) * 10 : 0,
        index ? 3 : 4.5
      )
    })
    return sheet
  })
  const flower = (context: Context, px: number, py: number, size: number, tone: number, spin: number) => {
    if (size < 0.3) return
    context.save()
    context.translate(px, py)
    context.rotate(spin)
    context.drawImage(sprites[tone], -size * 1.1, -size * 1.1, size * 2.2, size * 2.2)
    context.restore()
  }
  const leaf = (context: Context, px: number, py: number, angle: number, size: number) => {
    context.save()
    context.translate(px, py)
    context.rotate(angle)
    context.fillStyle = stems[0]
    context.beginPath()
    context.moveTo(0, 0)
    context.quadraticCurveTo(size * 0.45, -size * 0.55, size * 1.25, 0)
    context.quadraticCurveTo(size * 0.45, size * 0.55, 0, 0)
    context.fill()
    context.fillStyle = stems[1]
    context.beginPath()
    context.moveTo(0, 0)
    context.lineTo(size * 1.25, 0)
    context.quadraticCurveTo(size * 0.45, size * 0.55, 0, 0)
    context.fill()
    context.restore()
  }

  const nod = avatar?.animate(
    { scale: [1, 0.92, 1.06, 1.02, 1.04, 0.95, 1], offset: [0, 0.05, 0.3, 0.45, 0.68, 0.92, 1] },
    { duration: DURATION, easing: 'ease-in-out' }
  )
  return join(
    paintLayers(scene, DURATION, {
      back: (context, progress) => {
        dim(
          context,
          scene,
          night,
          0.6 * easeInOut(phase(progress, 0.02, 0.3)) * (1 - easeInOut(phase(progress, 0.72, 0.98)))
        )
        context.lineCap = 'round'
        context.lineJoin = 'round'
        const shut = easeInOut(phase(progress, 0.68, 0.96))
        const sway = Math.sin(progress * 11) * 1.6
        const heads: (() => void)[] = []
        for (const { points, nodes, order, end, tone } of vines) {
          const lag = (order % 6) * 0.018
          const grown = easeOut(phase(progress, 0.03 + lag, 0.44 + lag)) * (1 - shut)
          const last = Math.floor(grown * (points.length - 1))
          if (last < 2) continue
          const shift = (index: number) => sway * (index / points.length) * (order % 2 ? 1 : -1)
          for (const [color, size] of [
            [stems[1], 4.4],
            [stems[0], 2.6]
          ] as const) {
            context.strokeStyle = color
            for (let from = 0; from < last; from += 12) {
              context.lineWidth = size * unit * (1 - (from / points.length) * 0.6)
              context.beginPath()
              for (let index = from; index <= Math.min(last, from + 12); index++)
                context.lineTo(points[index][0], points[index][1] + shift(index))
              context.stroke()
            }
          }
          for (const node of nodes) {
            if (last <= node.at) continue
            const open = overshoot(phase(last - node.at, 0, 16))
            const [px, py, heading] = points[node.at]
            if (node.flower)
              heads.push(() =>
                flower(
                  context,
                  px,
                  py + shift(node.at),
                  node.size * 1.05 * open * (1 - phase(shut, 0, 0.5)),
                  (tone + 1) % 3,
                  progress * 1.5
                )
              )
            else leaf(context, px, py + shift(node.at), heading + node.side * (0.95 - 0.15 * open), node.size * open)
          }
          const tip = points[last]
          const open = overshoot(phase(progress, 0.34 + lag, 0.52 + lag)) * (1 - phase(shut, 0.05, 0.6))
          heads.push(() => flower(context, tip[0], tip[1] + shift(last), end * open, tone, order + progress * 2))
        }
        heads.forEach((head) => head())
        wreath.forEach(({ angle, size, tone, at }) => {
          const open =
            overshoot(phase(progress, at, at + 0.2)) * (1 - easeIn(phase(progress, 0.8 + at * 0.5, 0.92 + at * 0.5)))
          if (open > 0)
            flower(
              context,
              x + Math.cos(angle + progress * 0.5) * outer * 0.84,
              y + Math.sin(angle + progress * 0.5) * outer * 0.84,
              size * open,
              tone,
              angle
            )
        })
        for (const { from, y: top, at, size, drift, turn, tone } of loose) {
          const life = phase(progress, at, at + 0.25)
          if (life <= 0 || life >= 1) continue
          context.save()
          context.globalAlpha = 1 - easeIn(life)
          context.translate(x + from + drift * life, top + 55 * life * life)
          context.rotate(turn * life + from)
          context.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(life * turn * 1.5)))
          context.fillStyle = tone
          petal(context, size * 1.5)
          context.restore()
        }
      }
    }),
    nod
  )
}
