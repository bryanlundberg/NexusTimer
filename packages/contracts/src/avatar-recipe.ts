import * as z from 'zod'

export const SCENE_AVATAR_VERSION = 1

export const AVATAR_SCENES = [
  'alpine',
  'planet',
  'wave',
  'desert',
  'aurora',
  'volcano',
  'island',
  'city',
  'lighthouse',
  'fuji',
  'moon',
  'waterfall'
] as const
export type AvatarScene = (typeof AVATAR_SCENES)[number]

export const AVATAR_TIMES = ['dawn', 'day', 'sunset', 'night'] as const
export type AvatarTime = (typeof AVATAR_TIMES)[number]

export const AVATAR_ORBS = ['sun', 'moon', 'none'] as const
export type AvatarOrb = (typeof AVATAR_ORBS)[number]

export const AVATAR_EFFECTS = ['none', 'clouds', 'stars', 'meteor', 'snow'] as const
export type AvatarEffect = (typeof AVATAR_EFFECTS)[number]

export const AVATAR_TURNS = ['left', 'right'] as const
export type AvatarTurn = (typeof AVATAR_TURNS)[number]

export const sceneAvatarRecipeSchema = z.object({
  v: z.literal(SCENE_AVATAR_VERSION),
  scene: z.enum(AVATAR_SCENES),
  time: z.enum(AVATAR_TIMES),
  orb: z.enum(AVATAR_ORBS),
  effect: z.enum(AVATAR_EFFECTS),
  turn: z.enum(AVATAR_TURNS)
})

export type SceneAvatarRecipe = z.infer<typeof sceneAvatarRecipeSchema>
