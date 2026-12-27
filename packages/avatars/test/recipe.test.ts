import { AVATAR_SCENES, AVATAR_TIMES, AVATAR_TURNS, sceneAvatarRecipeSchema } from '@nexustimer/contracts'
import { describe, expect, it } from 'vitest'
import { DEFAULT_SCENE_AVATAR, normalizeSceneAvatar, randomSceneAvatar } from '../src'

const RECIPES = Array.from({ length: 5000 }, (_, i) => randomSceneAvatar(`user-${i}`))

describe('sceneAvatarRecipeSchema', () => {
  it('accepts the default recipe', () => {
    expect(sceneAvatarRecipeSchema.safeParse(DEFAULT_SCENE_AVATAR).success).toBe(true)
  })

  it.each([
    ['an unknown version', { v: 2 }],
    ['an unknown scene', { scene: 'swamp' }],
    ['an unknown time', { time: 'noon' }],
    ['an unknown orb', { orb: 'comet' }],
    ['an unknown effect', { effect: '"/><script>' }],
    ['an unknown turn', { turn: 'up' }]
  ])('rejects %s', (_, patch) => {
    expect(sceneAvatarRecipeSchema.safeParse({ ...DEFAULT_SCENE_AVATAR, ...patch }).success).toBe(false)
  })
})

describe('normalizeSceneAvatar', () => {
  it('keeps a valid recipe and drops unknown keys', () => {
    const recipe = { v: 1, scene: 'fuji', time: 'night', orb: 'moon', effect: 'snow', turn: 'left' } as const
    expect(normalizeSceneAvatar({ ...recipe, head: 'crown' })).toEqual(recipe)
  })

  it('replaces invalid values with the defaults', () => {
    const invalid = { v: 9, scene: 42, time: null, orb: {}, effect: 'x', turn: undefined }
    expect(normalizeSceneAvatar(invalid)).toEqual(DEFAULT_SCENE_AVATAR)
  })

  it.each([null, undefined, 'cube', 7, []])('returns the default for %j', (input) => {
    expect(normalizeSceneAvatar(input)).toEqual(DEFAULT_SCENE_AVATAR)
  })
})

describe('randomSceneAvatar', () => {
  it('is stable for a seed', () => {
    expect(randomSceneAvatar('user-1')).toEqual(RECIPES[1])
  })

  it('always returns a valid recipe', () => {
    for (const recipe of RECIPES) expect(sceneAvatarRecipeSchema.safeParse(recipe).success).toBe(true)
  })

  it('reaches every scene at every time on both sides', () => {
    const seen = new Set(RECIPES.map(({ scene, time, turn }) => `${scene} ${time} ${turn}`))
    expect(seen.size).toBe(AVATAR_SCENES.length * AVATAR_TIMES.length * AVATAR_TURNS.length)
  })

  it('keeps the moon and the stars out of the day', () => {
    for (const { time, orb, effect } of RECIPES) {
      expect(orb).not.toBe(time === 'night' ? 'sun' : 'moon')
      if (time === 'day') expect(['none', 'clouds']).toContain(effect)
    }
  })
})
