import { circle, dark, dot, join, many, mix, pale, TAU, type Context } from './canvasTools'
import { between, clamp, easeIn, easeInOut, easeOut, phase } from './curves'
import { readColors, type Effect } from './scene'
import { coverMask, paintLayers } from './sceneLayers'

const DURATION = 2300
const HIT = 0.13
const POINTS = 220

export const inkSplash: Effect = (scene) => {
  const { width, avatar, center } = scene
  const { x, y, radius, outer } = center
  const { accents } = readColors(scene)
  const reachX = Math.max(x, width - x) * 1.5
  const reachY = Math.max(y, scene.artHeight) * 1.75
  const fingerCount = clamp(width / 20, 12, 20)
  const fingers = many(fingerCount, (index) => ({
    angle: ((index + between(0.15, 0.85)) / fingerCount) * TAU,
    long: between(0.25, 1),
    slim: between(0.09, 0.17)
  }))
  const drops = many(clamp(width / 6, 40, 110), () => ({
    angle: between(0, TAU),
    far: between(0.35, 1.05),
    size: between(1.4, 5.5),
    late: between(0, 0.09)
  }))
  const bands = [
    { tone: dark(accents[0], 45), lag: 0, size: 1 },
    { tone: accents[0], lag: 0.012, size: 0.95 },
    { tone: pale(accents[0], 45), lag: 0.05, size: 0.78 },
    { tone: accents[2], lag: 0.058, size: 0.755 },
    { tone: dark(accents[2], 40), lag: 0.105, size: 0.54 },
    { tone: accents[1], lag: 0.115, size: 0.515 },
    { tone: pale(accents[1], 50), lag: 0.155, size: 0.3 },
    { tone: dark(accents[0], 55), lag: 0.162, size: 0.28 }
  ]

  const blob = (context: Context, size: number, spike: number, wobble: number, swirl: number) => {
    context.beginPath()
    let [lastX, lastY] = [0, 0]
    for (let index = 0; index <= POINTS; index++) {
      const angle = (index / POINTS) * TAU
      let far =
        1 +
        0.07 * Math.sin(angle * 3 + wobble * 5) +
        0.05 * Math.sin(angle * 5 - wobble * 8) +
        0.03 * Math.sin(angle * 9 + wobble * 11)
      for (const finger of fingers) {
        const apart = Math.abs(((angle - finger.angle + Math.PI * 3) % TAU) - Math.PI) / finger.slim
        if (apart < 2) far += spike * finger.long * Math.exp(-(apart ** 4))
      }
      const turn = angle + swirl * (far - 0.6)
      const px = x + Math.cos(turn) * far * mix(size * outer, reachX * size, clamp(size))
      const py = y + Math.sin(turn) * far * mix(size * outer, reachY * size, clamp(size))
      if (index > 1) context.quadraticCurveTo(lastX, lastY, (lastX + px) / 2, (lastY + py) / 2)
      else if (index) context.moveTo((lastX + px) / 2, (lastY + py) / 2)
      ;[lastX, lastY] = [px, py]
    }
    context.closePath()
  }

  const gulp = avatar?.animate(
    {
      scale: ['1', '1', '0.8 0.72', '1', '1', '0.78', '1.2', '0.95', '1'],
      offset: [0, HIT - 0.01, HIT + 0.03, 0.26, 0.6, 0.8, 0.87, 0.94, 1]
    },
    { duration: DURATION, easing: 'ease-in-out' }
  )

  const drawDrop = (context: Context, fall: number) => {
    const drop = mix(-30, y - radius * 0.5, easeIn(fall))
    const size = outer * 0.2
    context.fillStyle = accents[0]
    context.beginPath()
    context.moveTo(x, drop - size * 3.4)
    context.bezierCurveTo(x + size * 0.3, drop - size * 1.4, x + size, drop - size * 0.6, x + size, drop)
    context.arc(x, drop, size, 0, Math.PI)
    context.bezierCurveTo(x - size, drop - size * 0.6, x - size * 0.3, drop - size * 1.4, x, drop - size * 3.4)
    context.fill()
    context.fillStyle = pale(accents[0], 70)
    dot(context, x - size * 0.35, drop - size * 0.1, size * 0.22)
  }

  const drawBlots = (context: Context, progress: number) => {
    const pull = phase(progress, 0.55, 0.87)
    for (const { tone, lag, size } of bands) {
      const grown = easeOut(phase(progress, HIT + lag, HIT + 0.3 + lag))
      const back = 1 - easeInOut(phase(pull, 0.16 - lag, 1 - lag * 1.4)) ** 1.25
      const scale = grown * back * size
      if (scale <= 0.004) continue
      const spike = 0.85 * (1 - grown) + 0.16 * grown + 0.55 * Math.sin(pull * Math.PI)
      context.fillStyle = tone
      blob(context, scale, spike, progress + lag * 2, easeIn(pull) * 2.6 + progress * 0.5)
      context.fill()
    }
  }

  const drawSpray = (context: Context, progress: number) => {
    const spray = phase(progress, HIT, 0.5)
    const drink = easeIn(phase(progress, 0.58, 0.88))
    if (drink === 1) return
    drops.forEach(({ angle, far, size, late }, index) => {
      const out = easeOut(phase(spray, late, 0.75 + late)) * far * (1 - drink)
      if (out < 0.05) return
      const turn = angle + drink * 2.4
      const px = x + Math.cos(turn) * (outer * 0.5 + reachX * 0.72 * out)
      const py = y + Math.sin(turn) * (outer * 0.5 + reachY * 0.62 * out)
      const stretch = 1 + 1.6 * (1 - phase(spray, 0, 0.5)) + 1.8 * Math.sin(drink * Math.PI)
      context.save()
      context.translate(px, py)
      context.rotate(Math.atan2(py - y, px - x))
      context.scale(stretch, 1)
      context.fillStyle = index % 3 ? bands[index % 2 ? 1 : 0].tone : pale(accents[index % 2 ? 1 : 0], 30)
      dot(context, 0, 0, size)
      context.restore()
    })
  }

  const drawRing = (context: Context, life: number) => {
    if (life <= 0 || life >= 1) return
    context.globalAlpha = (1 - life) ** 1.4
    context.strokeStyle = accents[0]
    context.lineWidth = 8 * (1 - life) + 0.5
    circle(context, x, y, radius * 1.05 + easeOut(life) * outer * 0.75)
    context.stroke()
  }

  const front = (context: Context, progress: number) => {
    const fall = phase(progress, 0, HIT)
    if (fall < 1) {
      drawDrop(context, fall)
      return
    }
    drawBlots(context, progress)
    drawSpray(context, progress)
    drawRing(context, phase(progress, 0.86, 0.99))
  }

  return join(paintLayers(scene, DURATION, { front, mask: coverMask(scene) }), gulp)
}
