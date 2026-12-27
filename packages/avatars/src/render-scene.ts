import type { SceneAvatarRecipe } from '@nexustimer/contracts'
import { createPaints } from './paint'
import { normalizeSceneAvatar } from './recipe'
import { createBrush } from './scene'
import { SCENES } from './scenes'
import { group } from './shapes'
import { drawOrb, drawSky, drawSkyEffect, drawSnow, drawVignette } from './sky'

export type RenderSceneAvatarOptions = { uid?: string }

export function renderSceneAvatarSvg(input: SceneAvatarRecipe, { uid = 'av' }: RenderSceneAvatarOptions = {}) {
  const { scene: id, time, orb, effect, turn } = normalizeSceneAvatar(input)
  const scene = SCENES[id]
  const paints = createPaints(uid.replace(/[^\w-]/g, '') || 'av')
  const brush = createBrush(paints, time, scene.time)

  const view =
    drawSky(scene, brush) +
    drawSkyEffect(scene, brush, effect) +
    drawOrb(scene, brush, orb) +
    scene.draw(brush) +
    (effect === 'snow' ? drawSnow() : '')
  const picture = (turn === 'left' ? group('matrix(-1 0 0 1 128 0)', view) : view) + drawVignette(brush)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs>${paints.defs.join('')}</defs>${picture}</svg>`
}
