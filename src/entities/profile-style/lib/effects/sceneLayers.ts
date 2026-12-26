import { clear, type Context } from './canvasTools'
import { fadeOverText, paint } from './paint'
import type { EffectScene } from './scene'

type Draw = (context: Context, progress: number) => void

interface Layers {
  back?: Draw
  front?: Draw
  mask?: string
}

const VEIL = 28
const LOW_FADE = 54
const LOW_END = 14

export function coverMask(scene: EffectScene) {
  const { width, height, artHeight, center } = scene
  const nameBelow = Math.abs(center.x - width / 2) < width * 0.1
  if (artHeight >= height || !nameBelow) return fadeOverText(scene)
  const end = Math.max(artHeight, center.y + center.outer + 2)
  return `linear-gradient(black ${end - 16}px, transparent ${end}px)`
}

export function dim(context: Context, { width, height, artHeight }: EffectScene, color: string, amount: number) {
  if (amount <= 0) return
  context.globalAlpha = amount
  context.fillStyle = color
  if (artHeight < height) {
    const veil = context.createLinearGradient(0, artHeight - VEIL, 0, artHeight)
    veil.addColorStop(0, color)
    veil.addColorStop(1, clear(color, 0))
    context.fillStyle = veil
  }
  context.fillRect(0, 0, width, height)
  context.globalAlpha = 1
}

export function fadeLow(context: Context, { width, height, artHeight }: EffectScene) {
  if (artHeight >= height) return
  const veil = context.createLinearGradient(0, artHeight - LOW_FADE, 0, artHeight - LOW_END)
  veil.addColorStop(0, 'transparent')
  veil.addColorStop(1, 'black')
  context.save()
  context.globalCompositeOperation = 'destination-out'
  context.globalAlpha = 1
  context.fillStyle = veil
  context.fillRect(0, artHeight - LOW_FADE, width, height)
  context.restore()
}

export function dusk(context: Context, scene: EffectScene, color: string, amount: number) {
  context.globalAlpha = 0.7 * amount
  context.fillStyle = color
  context.fillRect(0, 0, scene.width, scene.height)
  context.globalAlpha = 0.74 * amount
  context.fillStyle = 'black'
  context.fillRect(0, 0, scene.width, scene.height)
  fadeLow(context, scene)
}

export function paintLayers(
  scene: EffectScene,
  duration: number,
  { back, front, mask = fadeOverText(scene) }: Layers
): { animations: Animation[]; layer: HTMLElement } {
  const layer = document.createElement('span')
  layer.style.cssText = 'position:absolute;inset:0;overflow:clip'
  scene.stage.append(layer)
  const add = (draw: Draw | undefined, depth: string) => {
    if (!draw) return []
    const run = paint({ ...scene, stage: layer }, duration, mask, draw)
    if (run.layer) run.layer.style.zIndex = depth
    return run.animations
  }
  return { animations: [...add(back, ''), ...add(front, '2')], layer }
}
