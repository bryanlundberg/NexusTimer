import {
  AVATAR_EFFECTS,
  AVATAR_ORBS,
  AVATAR_SCENES,
  AVATAR_TIMES,
  AVATAR_TURNS,
  SCENE_AVATAR_VERSION,
  type AvatarEffect,
  type AvatarOrb,
  type AvatarTime,
  type SceneAvatarRecipe
} from '@nexustimer/contracts'

type Random = () => number

function hashSeed(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function rng(seed: number): Random {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick<T extends string>(
  rand: Random,
  options: readonly [T, ...T[]],
  weights: Partial<Record<T, number>> = {}
): T {
  const weightOf = (option: T) => weights[option] ?? 1
  const total = options.reduce((sum, option) => sum + weightOf(option), 0)
  let r = rand() * total
  for (const option of options) {
    r -= weightOf(option)
    if (r < 0) return option
  }
  return options[0]
}

const ORB_WEIGHTS: Record<AvatarTime, Record<AvatarOrb, number>> = {
  dawn: { sun: 4, moon: 0, none: 1 },
  day: { sun: 4, moon: 0, none: 1 },
  sunset: { sun: 6, moon: 0, none: 1 },
  night: { sun: 0, moon: 5, none: 1 }
}

const EFFECT_WEIGHTS: Record<AvatarTime, Partial<Record<AvatarEffect, number>>> = {
  dawn: { clouds: 3, stars: 0, meteor: 0, snow: 0 },
  day: { clouds: 3, stars: 0, meteor: 0, snow: 0 },
  sunset: { clouds: 3, meteor: 0, snow: 0 },
  night: { none: 0, clouds: 1, stars: 3, meteor: 2, snow: 0 }
}

export function randomSceneAvatar(seed: string): SceneAvatarRecipe {
  const rand = rng(hashSeed(seed))
  const time = pick(rand, AVATAR_TIMES)
  return {
    v: SCENE_AVATAR_VERSION,
    scene: pick(rand, AVATAR_SCENES),
    time,
    orb: pick(rand, AVATAR_ORBS, ORB_WEIGHTS[time]),
    effect: pick(rand, AVATAR_EFFECTS, EFFECT_WEIGHTS[time]),
    turn: pick(rand, AVATAR_TURNS)
  }
}
