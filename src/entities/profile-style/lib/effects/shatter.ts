import type { Point } from '../geometry'
import { clear, glow, join, many, pale, TAU } from './canvasTools'
import { between, clamp, easeInOut, easeOut, phase } from './curves'
import { readColors, type Effect } from './scene'
import { coverMask, paintLayers } from './sceneLayers'

const DURATION = 2400
const CRACK = 0.13
const BREAK = 0.19
const HANG = 0.44
const RETURN = 0.6
const SEALED = 0.82
const SVG = 'http://www.w3.org/2000/svg'

export const shatter: Effect = (scene) => {
  const { stage, plate, width, avatar, center } = scene
  const { accents, ink } = readColors(scene)
  const { x, y, outer } = center
  const plateWidth = plate.offsetWidth
  const plateHeight = plate.offsetHeight
  const shiftX = plate.offsetLeft - stage.offsetLeft
  const shiftY = plate.offsetTop - stage.offsetTop
  const hitX = x - shiftX
  const hitY = y - shiftY
  const far = Math.hypot(Math.max(hitX, plateWidth - hitX), Math.max(hitY, plateHeight - hitY)) + 20
  const spokes = many(10, (index) => ((index + between(-0.3, 0.3)) / 10) * TAU)
  const at = (angle: number, distance: number): Point => [
    hitX + Math.cos(angle) * distance,
    hitY + Math.sin(angle) * distance
  ]
  const rings = spokes.map(() => [
    outer * 0.58,
    outer * between(0.95, 1.25),
    Math.min(outer * between(1.75, 2.4), far * 0.8),
    ...(far > outer * 5 ? [outer * between(3.3, 4.4), outer * between(5.6, 7)] : []),
    far * 1.3
  ])
  const depth = rings[0].length - 1
  const shards = spokes.flatMap((angle, index) => {
    const next = (index + 1) % spokes.length
    return many(depth, (ring): Point[] => [
      at(angle, rings[index][ring]),
      at(angle, rings[index][ring + 1]),
      at(spokes[next], rings[next][ring + 1]),
      at(spokes[next], rings[next][ring])
    ])
  })

  const glitter = many(clamp(width / 4, 60, 150), (index) => ({
    angle: between(0, TAU),
    far: between(0.25, 1),
    size: between(1.5, 5),
    spin: between(2, 9),
    off: between(0, TAU),
    tone: index % 3 ? accents[index % 4] : 'white'
  }))
  const rays = many(16, (index) => ({
    angle: ((index + between(-0.3, 0.3)) / 16) * TAU,
    wide: between(0.04, 0.13),
    tone: accents[index % 4]
  }))
  const reach = clamp(width * 0.6, 150, 520)

  const run = paintLayers(scene, DURATION, {
    mask: '',
    back: (context, progress) => {
      const open = easeOut(phase(progress, BREAK, HANG)) * (1 - easeInOut(phase(progress, RETURN, SEALED)))
      if (open <= 0) return
      context.globalAlpha = open * 0.8
      for (const { angle, wide, tone } of rays) {
        const turn = angle + progress * 0.7
        const beam = context.createRadialGradient(x, y, 0, x, y, reach)
        beam.addColorStop(0, tone)
        beam.addColorStop(1, clear(tone, 0))
        context.fillStyle = beam
        context.beginPath()
        context.moveTo(x, y)
        context.lineTo(x + Math.cos(turn - wide) * reach, y + Math.sin(turn - wide) * reach)
        context.lineTo(x + Math.cos(turn + wide) * reach, y + Math.sin(turn + wide) * reach)
        context.fill()
      }
      glow(context, x, y, outer * 2.3, pale(accents[0], 40))
    }
  })
  const { layer } = run
  layer.style.maskImage = coverMask(scene)

  const isOutside = (points: Point[]) =>
    points.every(([left]) => left < 0) ||
    points.every(([left]) => left > plateWidth) ||
    points.every(([, top]) => top < 0) ||
    points.every(([, top]) => top > plateHeight)

  const makeGlass = (points: Point[]) => {
    const glass = document.createElementNS(SVG, 'svg')
    const facet = document.createElementNS(SVG, 'polygon')
    const fill = clear(Math.random() > 0.5 ? 'white' : accents[1], between(6, 38))
    glass.setAttribute('style', 'position:absolute;inset:0;width:100%;height:100%')
    facet.setAttribute('points', points.map((point) => point.join()).join(' '))
    facet.setAttribute('style', `fill:${fill};stroke:${ink};stroke-width:2.4`)
    glass.append(facet)
    return glass
  }

  const breakOff = (points: Point[]) => {
    const middleX = points.reduce((sum, [left]) => sum + clamp(left, 0, plateWidth), 0) / points.length
    const middleY = points.reduce((sum, [, top]) => sum + clamp(top, 0, plateHeight), 0) / points.length
    const outline = points.map(([left, top]) => `${left.toFixed(1)}px ${top.toFixed(1)}px`)
    const piece = document.createElement('span')
    piece.style.cssText = `position:absolute;left:${shiftX}px;top:${shiftY}px;width:${plateWidth}px;height:${plateHeight}px;transform-origin:${middleX}px ${middleY}px;clip-path:polygon(${outline});opacity:0;will-change:transform`
    const copy = plate.cloneNode(true) as HTMLElement
    copy.style.cssText += ';inset:0;width:100%;height:100%'
    const glass = makeGlass(points)
    piece.append(copy, glass)
    layer.append(piece)

    const angle = Math.atan2(middleY - hitY, middleX - hitX)
    const push = between(0.7, 1.25)
    const turn = between(28, 58) * (Math.random() > 0.35 ? 1 : -1)
    const lift = between(10, 120)
    const axis = `${-Math.sin(angle).toFixed(2)},${Math.cos(angle).toFixed(2)},0.4`
    const drift = (amount: number) => {
      const away = outer * 0.75 * push * amount
      const shift = [Math.cos(angle) * away, Math.sin(angle) * away * 0.7, lift * amount].map(
        (value) => `${value.toFixed(1)}px`
      )
      return `perspective(600px) translate3d(${shift}) rotate3d(${axis},${(turn * amount).toFixed(1)}deg)`
    }

    return [
      piece.animate(
        {
          transform: [drift(0), drift(0), drift(1), drift(1.16), drift(0), drift(0)],
          offset: [0, BREAK, HANG, RETURN, SEALED, 1],
          easing: ['linear', 'cubic-bezier(0.1,0.7,0.3,1)', 'linear', 'cubic-bezier(0.7,0,0.9,0.6)', 'linear', 'linear']
        },
        DURATION
      ),
      piece.animate({ opacity: [0, 0, 1, 1, 0, 0], offset: [0, CRACK, CRACK, SEALED, SEALED, 1] }, DURATION),
      glass.animate({ opacity: [0, 1, 1, 0], offset: [0, CRACK + 0.02, SEALED - 0.04, SEALED] }, DURATION)
    ]
  }
  const pieces = shards.filter((points) => !isOutside(points)).flatMap(breakOff)

  const over = paintLayers({ ...scene, stage: layer }, DURATION, {
    mask: '',
    back: (context, progress) => {
      const drawLines = (alpha: number, size: number, tone: string, shown: number) => {
        context.globalAlpha = alpha
        context.strokeStyle = tone
        context.lineWidth = size
        context.beginPath()
        spokes.forEach((angle, index) => {
          const next = (index + 1) % spokes.length
          rings[index].forEach((ring, step) => {
            if (step > shown * depth) return
            const [left, top] = at(angle, ring)
            if (step) context.lineTo(left + shiftX, top + shiftY)
            else context.moveTo(left + shiftX, top + shiftY)
          })
          for (let ring = 1; ring < depth; ring++) {
            if (shown * depth < ring) continue
            const [fromX, fromY] = at(angle, rings[index][ring])
            const [toX, toY] = at(spokes[next], rings[next][ring])
            context.moveTo(fromX + shiftX, fromY + shiftY)
            context.lineTo(toX + shiftX, toY + shiftY)
          }
        })
        context.stroke()
      }
      const crack = phase(progress, CRACK - 0.02, CRACK + 0.03)
      if (crack > 0 && progress < BREAK + 0.03) drawLines(1, 1.6, ink, crack)
      const seal = phase(progress, SEALED - 0.01, 0.98)
      if (seal > 0 && seal < 1) {
        drawLines((1 - seal) ** 1.5 * 0.4, 7, accents[0], 1)
        drawLines((1 - seal) ** 1.5, 2, ink, 1)
      }
      const life = easeOut(phase(progress, BREAK, HANG)) + phase(progress, HANG, RETURN) * 0.14
      const back = phase(progress, RETURN, SEALED - 0.01)
      const spread = life * (1 - back ** 2.4)
      if (spread <= 0) return
      glitter.forEach(({ angle, far, size, spin, off, tone }) => {
        const away = outer * 0.7 + far * reach * spread
        const flat = Math.cos(progress * spin * 5 + off)
        context.save()
        context.globalAlpha = 0.95 * (1 - phase(back, 0.85, 1))
        context.translate(x + Math.cos(angle) * away, y + Math.sin(angle) * away * 0.75)
        context.rotate(off + progress * spin)
        context.scale(1, flat)
        context.fillStyle = Math.abs(flat) > 0.88 ? 'white' : tone
        context.beginPath()
        context.moveTo(size, 0)
        context.lineTo(-size * 0.7, size * 0.8)
        context.lineTo(-size * 0.3, -size)
        context.fill()
        context.restore()
      })
    }
  })

  const hide = plate.animate({ opacity: [1, 1, 0, 0, 1, 1], offset: [0, CRACK, CRACK, SEALED, SEALED, 1] }, DURATION)
  const punch = avatar?.animate(
    {
      scale: [1, 0.8, 1.22, 1.14, 1.16, 0.93, 1.03, 1],
      offset: [0, CRACK - 0.02, BREAK + 0.02, 0.32, RETURN, SEALED + 0.01, 0.9, 1]
    },
    { duration: DURATION, easing: 'ease-in-out' }
  )
  return join(run, ...over.animations, ...pieces, hide, punch)
}
