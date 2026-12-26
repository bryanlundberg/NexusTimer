import { dark, dot, join, many, pale, TAU } from './canvasTools'
import { between, clamp, easeInOut, easeOut, phase } from './curves'
import { readColors, type Effect } from './scene'
import { paintLayers } from './sceneLayers'

const DURATION = 2300

export const brushRibbon: Effect = (scene) => {
  const { width, artHeight, avatar, center } = scene
  const { accents } = readColors(scene)
  const thick = clamp(artHeight * 0.36, 40, 78)
  const chunk = width > 600 ? 5 : 3
  const loops = Math.max(2, Math.round(width / (artHeight * 1.05)))
  const margin = thick * 1.5
  const steps = loops * 70
  const middle = Math.min(artHeight * 0.5, center.y)
  const spine = many(steps + 1, (index) => {
    const part = index / steps
    const turn = part * loops * TAU - Math.PI * 0.5
    const curl = Math.sin(part * Math.PI) ** 0.4
    return [
      -margin + part * (width + margin * 2) + Math.cos(turn) * artHeight * 0.5 * curl,
      middle + Math.sin(turn) * artHeight * 0.34 * curl
    ]
  })
  const normals = spine.map((_, index) => {
    const before = spine[Math.max(0, index - 1)]
    const after = spine[Math.min(steps, index + 1)]
    const long = Math.hypot(after[0] - before[0], after[1] - before[1]) || 1
    return [-(after[1] - before[1]) / long, (after[0] - before[0]) / long]
  })
  const palette = [accents[2], accents[0], accents[1], accents[3]]
  const hairs = many(22, (index) => {
    const lane = index / 21
    const base = palette[Math.floor(clamp(lane * 4 + between(-0.35, 0.35), 0, 3.9))]
    const shade = Math.random()
    const tone = shade > 0.72 ? pale(base, between(18, 50)) : shade < 0.25 ? dark(base, between(14, 34)) : base
    const tones = many(9, (level) => (level < 4 ? dark(tone, (4 - level) * 5) : pale(tone, (level - 4) * 5)))
    return {
      lane: lane - 0.5,
      tones,
      wide: (thick / 21) * between(1.15, 2),
      short: Math.round(between(0, 9)),
      dry: between(0, 1)
    }
  })
  const drops = many(clamp(width / 7, 34, 100), (index) => {
    const at = Math.floor(between(0.08, 0.95) * steps)
    const side = Math.random() > 0.5 ? 1 : -1
    return {
      at,
      dx: normals[at][0] * side * thick * between(0.6, 1.25),
      dy: normals[at][1] * side * thick * between(0.6, 1.25),
      size: between(1, 4.2),
      tone: palette[index % 4]
    }
  })

  const nudge = avatar?.animate(
    {
      rotate: ['0deg', '-8deg', '9deg', '-6deg', '4deg', '0deg'],
      scale: [1, 1.05, 1.08, 1.05, 1.02, 1],
      offset: [0, 0.18, 0.38, 0.56, 0.76, 0.92]
    },
    { duration: DURATION, easing: 'ease-in-out' }
  )
  return join(
    paintLayers(scene, DURATION, {
      back: (context, progress) => {
        const head = easeInOut(phase(progress, 0, 0.56)) * (steps + 12)
        const tail = easeInOut(phase(progress, 0.5, 0.98)) * (steps + 12)
        context.lineCap = 'butt'
        context.lineJoin = 'round'
        for (let from = Math.floor(tail / chunk) * chunk - chunk; from < head; from += chunk) {
          const at = clamp(from, 0, steps)
          const lit = normals[at][1] * 0.75 - normals[at][0] * 0.65
          const level = Math.round(clamp(lit * 4 + 4, 0, 8))
          for (const { lane, tones, wide, short, dry } of hairs) {
            const begin = Math.max(from, Math.ceil(tail + short * 1.4), 0)
            const end = Math.min(from + chunk + 1, Math.floor(head - short), steps)
            if (end <= begin) continue
            const worn = Math.sin((from / steps) * 41 + dry * TAU) * dry
            context.strokeStyle = tones[level]
            context.lineWidth = wide * (worn > 0.72 ? 0.45 : 1)
            context.beginPath()
            for (let index = begin; index <= end; index++)
              context.lineTo(
                spine[index][0] + normals[index][0] * lane * thick,
                spine[index][1] + normals[index][1] * lane * thick
              )
            context.stroke()
          }
        }
        for (const { at, dx, dy, size, tone } of drops) {
          const born = phase(head, at, at + 14)
          const gone = phase(tail, at, at + 14)
          if (!born || gone === 1) continue
          context.fillStyle = tone
          dot(
            context,
            spine[at][0] + dx * easeOut(born),
            spine[at][1] + dy * easeOut(born),
            size * Math.min(1, born * 2) * (1 - gone)
          )
        }
      }
    }),
    nudge
  )
}
