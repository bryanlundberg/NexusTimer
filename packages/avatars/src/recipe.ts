import {
  AVATAR_EFFECTS,
  AVATAR_ORBS,
  AVATAR_SCENES,
  AVATAR_TIMES,
  AVATAR_TURNS,
  SCENE_AVATAR_VERSION,
  type SceneAvatarRecipe
} from '@nexustimer/contracts'

export const DEFAULT_SCENE_AVATAR: SceneAvatarRecipe = {
  v: SCENE_AVATAR_VERSION,
  scene: 'alpine',
  time: 'sunset',
  orb: 'sun',
  effect: 'clouds',
  turn: 'right'
}

function oneOf<T extends string>(options: readonly T[], value: unknown, fallback: T): T {
  return options.find((option) => option === value) ?? fallback
}

export function normalizeSceneAvatar(input: unknown): SceneAvatarRecipe {
  const raw: Record<string, unknown> = input && typeof input === 'object' ? { ...input } : {}
  const d = DEFAULT_SCENE_AVATAR
  return {
    v: SCENE_AVATAR_VERSION,
    scene: oneOf(AVATAR_SCENES, raw.scene, d.scene),
    time: oneOf(AVATAR_TIMES, raw.time, d.time),
    orb: oneOf(AVATAR_ORBS, raw.orb, d.orb),
    effect: oneOf(AVATAR_EFFECTS, raw.effect, d.effect),
    turn: oneOf(AVATAR_TURNS, raw.turn, d.turn)
  }
}
