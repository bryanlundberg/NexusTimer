import type { EffectRun, EffectScene } from './scene'

type Draw = (context: CanvasRenderingContext2D, progress: number) => void

const DISSOLVE = 28

export function fadeOverText({ height, artHeight, center }: EffectScene, clearRadius = center.outer + 5) {
  if (artHeight >= height) return ''
  const aroundAvatar = `radial-gradient(circle at ${center.x}px ${center.y}px, black ${clearRadius}px, transparent ${clearRadius + 3}px)`
  return `${aroundAvatar}, linear-gradient(black ${artHeight - DISSOLVE}px, transparent ${artHeight}px)`
}

type Canvas = Pick<EffectScene, 'stage' | 'width' | 'height'>

export function paint({ stage, width, height }: Canvas, duration: number, mask: string, draw: Draw): EffectRun {
  const density = Math.min(window.devicePixelRatio || 1, 2)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * density)
  canvas.height = Math.round(height * density)
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'
  canvas.style.maskImage = mask
  stage.append(canvas)

  const context = canvas.getContext('2d')
  const clock = canvas.animate(null, duration)
  const frame = () => {
    if (!context || !canvas.isConnected) return
    context.setTransform(density, 0, 0, density, 0, 0)
    context.globalAlpha = 1
    context.clearRect(0, 0, width, height)
    draw(context, Math.min(1, Number(clock.currentTime) / duration))
    if (clock.playState === 'running') requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)

  return { animations: [clock], layer: canvas }
}

export function traceSticker(context: CanvasRenderingContext2D, size: number) {
  const half = size / 2
  const cut = size * 0.26
  context.beginPath()
  context.moveTo(-half, -half)
  context.lineTo(half, -half)
  context.lineTo(half, half - cut)
  context.lineTo(half - cut, half)
  context.lineTo(-half, half)
  context.closePath()
}

export function drawPiece(context: CanvasRenderingContext2D, size: number, color: string, body: string) {
  context.fillStyle = body
  traceSticker(context, size * 1.24)
  context.fill()
  context.fillStyle = color
  traceSticker(context, size)
  context.fill()
}
