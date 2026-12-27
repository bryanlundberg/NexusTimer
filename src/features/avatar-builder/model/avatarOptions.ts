import {
  AVATAR_EFFECTS,
  AVATAR_ORBS,
  AVATAR_SCENES,
  AVATAR_TIMES,
  AVATAR_TURNS,
  type SceneAvatarRecipe
} from '@nexustimer/contracts'

export const BUILDER_TABS = ['scene', 'time', 'details'] as const
export type BuilderTab = (typeof BUILDER_TABS)[number]

export const SLOT_OPTIONS = {
  scene: AVATAR_SCENES,
  time: AVATAR_TIMES,
  orb: AVATAR_ORBS,
  effect: AVATAR_EFFECTS,
  turn: AVATAR_TURNS
} as const satisfies Record<Exclude<keyof SceneAvatarRecipe, 'v'>, readonly string[]>

export const DETAIL_SLOTS = ['orb', 'effect', 'turn'] as const
