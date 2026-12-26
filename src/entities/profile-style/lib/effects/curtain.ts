import type { Point } from '../geometry'
import { clear, dark, dot, glow, join, many, mix, pale, TAU, type Context } from './canvasTools'
import { between, clamp, easeIn, easeInOut, easeOut, phase } from './curves'
import { readColors, type Effect } from './scene'
import { coverMask, paintLayers } from './sceneLayers'

const DURATION = 2800

export const curtain: Effect = (scene) => {
  const { width, artHeight, avatar, center } = scene
  const { x, y, outer } = center
  const { accents } = readColors(scene)
  const cloth = [pale(accents[0], 22), accents[0], dark(accents[0], 38), dark(accents[0], 68)]
  const gold = accents[3] === accents[0] ? accents[1] : accents[3]
  const goldLight = pale(gold, 45)
  const goldDark = dark(gold, 45)
  const floor = Math.max(artHeight, y + outer) + 20
  const top = clamp(artHeight * 0.17, 18, 40)
  const confetti = many(clamp(width / 4, 60, 160), (index) => ({
    angle: between(-Math.PI * 0.97, -0.03 * Math.PI),
    far: between(0.3, 1),
    size: between(1.6, 4),
    spin: between(-12, 12),
    tone: [...accents, 'white'][index % 5],
    at: between(0, 0.05)
  }))
  const folds = clamp(Math.round(width / 34), 6, 18)

  const show = avatar?.animate(
    { scale: [1, 1, 0.7, 0.7, 1.14, 0.97, 1], offset: [0, 0.2, 0.3, 0.58, 0.72, 0.82, 0.92] },
    { duration: DURATION, easing: 'ease-in-out' }
  )
  const back = (context: Context, progress: number) => {
    const lit = phase(progress, 0.54, 0.64) * (1 - easeInOut(phase(progress, 0.8, 0.97)))
    if (lit <= 0) return
    context.globalAlpha = lit * 0.55
    context.fillStyle = dark(accents[2], 80)
    context.fillRect(0, 0, width, floor)
    for (const side of [-1, 1]) {
      const beam = context.createLinearGradient(0, 0, 0, floor)
      beam.addColorStop(0, pale(gold, 80))
      beam.addColorStop(1, clear(gold, 12))
      context.fillStyle = beam
      context.globalAlpha = lit * 0.6
      const from = x + side * outer * 1.5
      context.beginPath()
      context.moveTo(from - 5, -10)
      context.lineTo(from + 5, -10)
      context.lineTo(x + outer * 1.05 - side * 8, floor)
      context.lineTo(x - outer * 1.05 - side * 8, floor)
      context.fill()
    }
    context.globalAlpha = lit
    glow(context, x, y, outer * 1.7, pale(gold, 60))
  }

  const drawDrapes = (context: Context, progress: number, cover: number) => {
    for (const side of [0, 1]) {
      const edge = side ? width : 0
      const middle = mix(edge, x, cover)
      const sway =
        Math.sin(progress * 24) * 7 * Math.sin(phase(progress, 0.05, 0.4) * Math.PI) +
        Math.sin(phase(progress, 0.56, 0.86) * Math.PI) * -26 * (side ? -1 : 1)
      const count = Math.max(3, Math.round((folds * Math.abs(x - edge)) / width) * 2)
      for (let fold = 0; fold < count; fold++) {
        const flutter = Math.sin(fold * 1.7 + progress * 15) * 2
        const start = fold / count
        const end = (fold + 1) / count
        const topLeft = mix(edge, middle, start)
        const topRight = mix(edge, middle, end)
        const lowLeft = topLeft + (sway * start + flutter)
        const lowRight = topRight + (sway * end + flutter)
        const lap = fold < count - 1 ? (side ? -0.8 : 0.8) : 0
        const shade = context.createLinearGradient(topLeft, 0, topRight, 0)
        shade.addColorStop(0, cloth[3])
        shade.addColorStop(0.28, cloth[1])
        shade.addColorStop(0.46, cloth[0])
        shade.addColorStop(0.68, cloth[1])
        shade.addColorStop(1, cloth[2])
        context.fillStyle = shade
        context.beginPath()
        context.moveTo(topLeft, 0)
        context.lineTo(topRight + lap, 0)
        context.quadraticCurveTo(topRight + lap, floor * 0.6, lowRight + lap, floor)
        context.lineTo(lowLeft, floor)
        context.quadraticCurveTo(topLeft, floor * 0.6, topLeft, 0)
        context.fill()
      }
      for (const [size, tone] of [
        [6, goldDark],
        [3.4, gold],
        [1, goldLight]
      ] as const) {
        context.strokeStyle = tone
        context.lineWidth = size
        context.beginPath()
        context.moveTo(middle, 0)
        context.quadraticCurveTo(middle, floor * 0.6, middle + sway, floor)
        context.stroke()
      }
    }
  }

  const drawSpotlights = (context: Context, spot: number) => {
    if (spot <= 0 || spot >= 1) return
    const find = easeInOut(phase(spot, 0, 0.72))
    context.save()
    context.globalAlpha = Math.min(1, Math.sin(spot * Math.PI) * 1.8)
    context.fillStyle = 'rgb(0 0 0 / 0.5)'
    const lights = [-1, 1].map((side): Point => [
      x + side * Math.cos(find * Math.PI * 1.5) * (1 - find) * Math.min(width * 0.42, 340),
      y + Math.sin(find * 9 + side) * (1 - find) * artHeight * 0.35
    ])
    lights.forEach(([lightX, lightY]) => {
      context.beginPath()
      context.rect(0, 0, width, floor)
      context.moveTo(lightX + outer * 0.82, lightY)
      context.arc(lightX, lightY, outer * 0.82, 0, TAU, true)
      context.clip()
    })
    context.fillRect(0, 0, width, floor)
    context.restore()
    context.save()
    context.globalAlpha = Math.min(1, Math.sin(spot * Math.PI) * 1.8) * 0.5
    context.globalCompositeOperation = 'lighter'
    lights.forEach((light) => glow(context, ...light, outer * 0.95, pale(gold, 50)))
    context.restore()
  }

  const drawConfetti = (context: Context, party: number) => {
    if (party <= 0 || party >= 1) return
    confetti.forEach(({ angle, far, size, spin, tone, at }) => {
      const life = phase(party, at, 0.86 + at)
      if (life <= 0 || life >= 1) return
      const flight = 1 - (1 - life) ** 4
      context.save()
      context.globalAlpha = 1 - easeIn(life)
      context.translate(
        x + Math.cos(angle) * flight * far * clamp(width * 0.55, 130, 460),
        y + Math.sin(angle) * flight * far * artHeight * 0.95 + 85 * life * life
      )
      context.rotate(spin * life)
      context.scale(1, Math.cos(life * spin * 1.6))
      context.fillStyle = tone
      context.beginPath()
      context.ellipse(0, 0, size * 1.5, size * 0.75, 0, 0, TAU)
      context.fill()
      context.restore()
    })
  }

  const drawValance = (context: Context, drop: number) => {
    if (drop <= 0) return
    const swags = Math.max(3, Math.round(width / 78))
    const lift = (drop - 1) * (top * 2.2)
    const step = width / swags
    for (let swag = 0; swag < swags; swag++) {
      const start = swag * step
      const end = start + step
      const middle = start + step / 2
      const deep = top * 1.75
      const shade = context.createLinearGradient(0, lift, 0, lift + deep)
      shade.addColorStop(0, cloth[2])
      shade.addColorStop(0.5, cloth[1])
      shade.addColorStop(1, cloth[0])
      context.fillStyle = shade
      context.beginPath()
      context.moveTo(start, lift - 4)
      context.lineTo(end, lift - 4)
      context.lineTo(end, lift + top * 0.55)
      context.quadraticCurveTo(middle, lift + deep * 1.3, start, lift + top * 0.55)
      context.fill()
      for (const part of [0.35, 0.68]) {
        context.strokeStyle = cloth[3]
        context.globalAlpha = 0.55
        context.lineWidth = 1.5
        context.beginPath()
        context.moveTo(start, lift + top * 0.55 * part)
        context.quadraticCurveTo(middle, lift + deep * 1.3 * part, end, lift + top * 0.55 * part)
        context.stroke()
      }
      context.globalAlpha = 1
      for (const [size, tone] of [
        [5, goldDark],
        [3, gold]
      ] as const) {
        context.strokeStyle = tone
        context.lineWidth = size
        context.beginPath()
        context.moveTo(start, lift + top * 0.55)
        context.quadraticCurveTo(middle, lift + deep * 1.3, end, lift + top * 0.55)
        context.stroke()
      }
    }
    for (let knot = 0; knot <= swags; knot++) {
      context.fillStyle = goldDark
      dot(context, knot * step, lift + top * 0.55, 5.5)
      context.fillStyle = gold
      dot(context, knot * step, lift + top * 0.5, 4)
    }
  }

  const front = (context: Context, progress: number) => {
    const shut = easeInOut(phase(progress, 0.05, 0.27)) * (1 - easeInOut(phase(progress, 0.56, 0.86)) * 1.12)
    if (shut > 0) drawDrapes(context, progress, shut)
    drawSpotlights(context, phase(progress, 0.28, 0.6))
    drawConfetti(context, phase(progress, 0.62, 1))
    drawValance(context, easeOut(phase(progress, 0, 0.12)) * (1 - easeIn(phase(progress, 0.85, 0.98))))
  }

  return join(paintLayers(scene, DURATION, { back, front, mask: coverMask(scene) }), show)
}
