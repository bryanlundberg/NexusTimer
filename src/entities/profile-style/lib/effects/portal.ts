import { clear, dark, dot, glow, join, many, pale, TAU, type Context } from './canvasTools'
import { between, easeIn, easeOut, overshoot, phase } from './curves'
import { readColors, type Effect } from './scene'
import { coverMask, paintLayers } from './sceneLayers'

const DURATION = 2300
const LEAP = 0.25
const INSIDE = 0.42
const OUT = 0.5
const LANDED = 0.68

interface Gate {
  at: number
  tone: string
  second: string
  way: 1 | -1
  opens: number
  hit: number
  shuts: number
}

const openness = (progress: number, { opens, shuts }: Gate) =>
  overshoot(phase(progress, opens, opens + 0.17)) * (1 - easeIn(phase(progress, shuts, shuts + 0.13)))

export const portal: Effect = (scene) => {
  const { avatar, center, width } = scene
  const { x, y, radius, outer } = center
  const { accents } = readColors(scene)
  const tall = outer * 0.88
  const slim = outer * 0.3
  const right = Math.min(outer * 1.6, width - x - slim * 0.75)
  const left = Math.min(outer * 1.6, Math.max(x - slim * 0.75, radius))
  const gates: Gate[] = [
    { at: x + right, tone: accents[0], second: accents[1], way: 1, opens: 0.03, hit: 0.35, shuts: 0.52 },
    { at: x - left, tone: accents[2], second: accents[3], way: -1, opens: 0.1, hit: 0.54, shuts: 0.74 }
  ]
  const sparks = gates.map(() =>
    many(56, () => ({
      angle: between(0, TAU),
      born: between(0, 0.75),
      far: between(16, 58),
      size: between(0.9, 2.6)
    }))
  )
  const jets = gates.map(() =>
    many(34, () => ({ angle: between(-1.2, 1.2), far: between(0.35, 1.3) * outer, size: between(1.2, 3.6) }))
  )

  const rim = (context: Context, gate: Gate, open: number, progress: number, from: number, to: number) => {
    const bands = [
      [gate.tone, 13, 0.22, 0],
      [gate.tone, 6.5, 0.9, 0],
      [gate.second, 3.4, 1, 1],
      [pale(gate.tone, 75), 1.8, 1, 2]
    ] as const
    for (const [tone, size, alpha, kind] of bands) {
      context.strokeStyle = tone
      context.globalAlpha = alpha
      context.lineWidth = size * Math.min(1, open)
      context.beginPath()
      for (let step = 0; step <= 44; step++) {
        const angle = from + ((to - from) * step) / 44
        const rough =
          1 + 0.035 * Math.sin(angle * 5 + progress * 40 + kind * 2) + 0.03 * Math.sin(angle * 9 - progress * 55 + kind)
        context.lineTo(
          gate.at + Math.cos(angle) * slim * Math.min(1.1, open) * rough,
          y + Math.sin(angle) * tall * open * (1 + (rough - 1) * 0.35)
        )
      }
      context.stroke()
    }
  }

  const back = (context: Context, progress: number) => {
    gates.forEach((gate) => {
      const open = openness(progress, gate)
      if (open <= 0.01) return
      context.globalAlpha = 0.75 * Math.min(1, open)
      glow(context, gate.at, y, tall * 1.3, gate.tone)
      context.globalAlpha = 1
      context.save()
      context.beginPath()
      context.ellipse(gate.at, y, slim * open, tall * open, 0, 0, TAU)
      context.fillStyle = dark(gate.tone, 88)
      context.fill()
      context.clip()
      context.globalAlpha = 0.55
      glow(context, gate.at + gate.way * slim * 0.45, y, tall * 0.7, gate.tone)
      for (let ring = 0; ring < 6; ring++) {
        const depth = (ring / 6 + progress * 3.2) % 1
        context.globalAlpha = 1 - depth
        context.strokeStyle = ring % 2 ? gate.tone : gate.second
        context.lineWidth = 3 * (1 - depth) + 0.5
        context.beginPath()
        context.ellipse(
          gate.at + gate.way * slim * 0.45 * depth,
          y,
          slim * open * (1 - depth),
          tall * open * (1 - depth),
          0,
          0,
          TAU
        )
        context.stroke()
      }
      context.restore()
      rim(context, gate, open, progress, 0, TAU)
    })
  }

  const front = (context: Context, progress: number) => {
    gates.forEach((gate, index) => {
      const open = openness(progress, gate)
      if (open > 0.01) {
        rim(context, gate, open, progress, -Math.PI / 2, Math.PI / 2)
        for (const { angle, born, far, size } of sparks[index]) {
          const life = (phase(progress, gate.opens, gate.shuts + 0.1) * 2.2 + born) % 1
          const turn = angle + life * 1.3
          context.globalAlpha = (1 - life) * Math.min(1, open)
          context.fillStyle = size > 2 ? pale(gate.tone, 70) : gate.second
          dot(
            context,
            gate.at + Math.cos(turn) * (slim * open + far * life * 0.7),
            y + Math.sin(turn) * (tall * open + far * life * 0.5),
            size * (1 - life * 0.5)
          )
        }
      }
      const jet = phase(progress, gate.hit, gate.hit + 0.24)
      if (jet > 0 && jet < 1) {
        context.lineCap = 'round'
        for (const { angle, far, size } of jets[index]) {
          const turn = (gate.way > 0 ? Math.PI : 0) + angle
          const head = far * easeOut(jet)
          const tail = far * easeOut(Math.max(0, jet - 0.16))
          context.globalAlpha = 1 - easeIn(jet)
          context.strokeStyle = size > 2.4 ? pale(gate.tone, 60) : gate.tone
          context.lineWidth = size * (1 - jet * 0.6)
          context.beginPath()
          context.moveTo(gate.at + Math.cos(turn) * tail, y + Math.sin(turn) * (tail + tall * 0.25))
          context.lineTo(gate.at + Math.cos(turn) * head, y + Math.sin(turn) * (head + tall * 0.25))
          context.stroke()
        }
      }
      const shut = phase(progress, gate.shuts + 0.12, gate.shuts + 0.25)
      if (shut > 0 && shut < 1) {
        context.globalAlpha = 1 - shut
        context.strokeStyle = pale(gate.tone, 50)
        context.lineWidth = 3 * (1 - shut)
        context.beginPath()
        context.ellipse(gate.at, y, easeOut(shut) * outer * 0.8, easeOut(shut) * outer * 0.25, 0, 0, TAU)
        context.stroke()
        glow(context, gate.at, y, outer * 0.5 * (1 - shut) + 1, 'white')
      }
    })
    const streak = phase(progress, OUT, LANDED + 0.04)
    if (streak > 0 && streak < 1) {
      const [from, to] = [x - left, x - radius * 0.9]
      const trail = context.createLinearGradient(from, 0, to, 0)
      trail.addColorStop(0, clear(gates[1].tone, 0))
      trail.addColorStop(1, gates[1].tone)
      context.fillStyle = trail
      context.globalAlpha = Math.sin(streak * Math.PI) * 0.7
      ;[-0.55, -0.2, 0.18, 0.5].forEach((lane, index) =>
        context.fillRect(from, y + lane * radius, Math.max(0, to - from) * easeOut(streak), 2 + (index % 2) * 2)
      )
    }
  }

  const gone = right + radius * 1.5
  const come = -(left + radius * 1.5)
  const none = `inset(${-radius}px ${-radius}px ${-radius}px ${-radius}px)`
  const clipRight = (shift: number) =>
    `inset(${-radius}px ${(shift + radius - right).toFixed(2)}px ${-radius}px ${-radius}px)`
  const clipLeft = (shift: number) =>
    `inset(${-radius}px ${-radius}px ${-radius}px ${(radius - left - shift).toFixed(2)}px)`
  const move = (offset: number, shift: number, clip: (shift: number) => string, easing = 'ease-in-out') => ({
    offset,
    translate: `${shift.toFixed(2)}px 0px`,
    clipPath: clip(shift),
    easing
  })
  const trip = avatar?.animate(
    [
      { offset: 0, translate: '0px 0px', clipPath: clipRight(0) },
      move(0.14, 0, clipRight),
      move(LEAP, -Math.min(radius * 0.3, x * 0.2), clipRight, 'cubic-bezier(0.6,0,0.9,0.5)'),
      move(INSIDE, gone, clipRight, 'linear'),
      move(INSIDE, come, clipLeft, 'linear'),
      move(OUT, come, clipLeft, 'cubic-bezier(0.1,0.7,0.3,1)'),
      move(LANDED, radius * 0.24, clipLeft),
      move(0.78, -radius * 0.06, clipLeft),
      move(0.86, 0, clipLeft),
      { offset: 1, translate: '0px 0px', clipPath: none }
    ],
    DURATION
  )
  return join(paintLayers(scene, DURATION, { back, front, mask: coverMask(scene) }), trip)
}
