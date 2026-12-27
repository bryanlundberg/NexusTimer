import type { SceneAvatarRecipe } from '@nexustimer/contracts'

export function withOption<K extends keyof SceneAvatarRecipe>(
  recipe: SceneAvatarRecipe,
  slot: K,
  value: SceneAvatarRecipe[K]
): SceneAvatarRecipe {
  const next = { ...recipe, [slot]: value }
  if (slot !== 'time' || next.orb === 'none') return next
  return { ...next, orb: next.time === 'night' ? 'moon' : 'sun' }
}
