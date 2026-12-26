import { many } from './canvasTools'
import { between } from './curves'
import { fadeOverText, paint } from './paint'
import { readColors, type Effect } from './scene'

const DURATION = 1300
const JUMP = 34
const SCANLINE = 3

const jump = () => `${Math.random() > 0.35 ? between(-JUMP, JUMP).toFixed(0) : 0}px`

export const glitch: Effect = (scene) => {
  const { stage, plate, width, artHeight, frames, avatar } = scene
  const { accents, ink } = readColors(scene)
  const tones = [...accents, ink]
  const layer = document.createElement('span')
  layer.style.cssText = 'position:absolute;inset:0;overflow:clip'
  stage.append(layer)

  const plateHeight = plate.offsetHeight
  const slides: Animation[] = []
  let top = 0
  while (top < artHeight) {
    const tall = between(7, 24)
    const strip = plate.cloneNode(true) as HTMLElement
    strip.style.clipPath = `inset(${top}px 0 ${Math.max(0, plateHeight - top - tall)}px 0)`
    strip.style.filter = Math.random() > 0.6 ? 'hue-rotate(70deg) saturate(1.6)' : ''
    layer.append(strip)
    slides.push(
      strip.animate(
        {
          translate: ['0px', jump(), jump(), '0px', '0px', jump(), jump(), jump(), '0px'],
          opacity: [0, 1, 1, 0, 0, 1, 1, 1, 0],
          offset: [0, 0.05, 0.14, 0.24, 0.46, 0.5, 0.6, 0.72, 0.84],
          easing: 'steps(1, end)'
        },
        DURATION
      )
    )
    top += tall
  }

  const noiseBar = () => ({
    x: between(-0.1, 0.9) * width,
    y: between(0, artHeight),
    wide: between(12, width * 0.38),
    tall: between(1.5, 7),
    tone: tones[Math.floor(between(0, 5))],
    alpha: between(0.45, 0.95)
  })
  let shownTick = -1
  let bars: ReturnType<typeof noiseBar>[] = []
  const noise = paint({ ...scene, stage: layer }, DURATION, fadeOverText(scene), (context, progress) => {
    const isBroken = (progress > 0.04 && progress < 0.25) || (progress > 0.48 && progress < 0.84)
    if (!isBroken) return
    const tick = Math.floor(progress * 26)
    if (tick !== shownTick) {
      shownTick = tick
      bars = many(15, noiseBar)
    }
    for (const { x, y, wide, tall, tone, alpha } of bars) {
      context.globalAlpha = alpha
      context.fillStyle = tone
      context.fillRect(x, y, wide, tall)
    }
    context.globalAlpha = 0.16
    context.fillStyle = 'black'
    for (let line = 0; line < artHeight; line += SCANLINE) context.fillRect(0, line, width, 1)
  })

  const parts = frames.length ? frames : avatar ? [avatar] : []
  const shifts = parts.map((part, index) =>
    part.animate(
      {
        translate: ['0 0', `${index ? 5 : -5}px 0`, '3px 1px', '0 0', '0 0', '-6px 1px', '5px -1px', '0 0'],
        offset: [0, 0.05, 0.14, 0.24, 0.46, 0.52, 0.66, 0.84],
        easing: 'steps(1, end)'
      },
      DURATION
    )
  )

  return { animations: [...noise.animations, ...slides, ...shifts], layer }
}
