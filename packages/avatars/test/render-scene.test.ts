import {
  AVATAR_EFFECTS,
  AVATAR_ORBS,
  AVATAR_SCENES,
  AVATAR_TIMES,
  AVATAR_TURNS,
  type SceneAvatarRecipe
} from '@nexustimer/contracts'
import { describe, expect, it } from 'vitest'
import { DEFAULT_SCENE_AVATAR, renderSceneAvatarSvg } from '../src'

const OPTIONS = {
  scene: AVATAR_SCENES,
  time: AVATAR_TIMES,
  orb: AVATAR_ORBS,
  effect: AVATAR_EFFECTS,
  turn: AVATAR_TURNS
} as const

const everyView = AVATAR_SCENES.flatMap((scene) =>
  AVATAR_TIMES.flatMap((time) =>
    AVATAR_ORBS.flatMap((orb) =>
      AVATAR_EFFECTS.map((effect): SceneAvatarRecipe => ({ v: 1, scene, time, orb, effect, turn: 'left' }))
    )
  )
)

const ids = (svg: string) => [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
const references = (svg: string) => [...svg.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1])

describe('renderSceneAvatarSvg', () => {
  it('renders a 128 unit square svg', () => {
    const svg = renderSceneAvatarSvg(DEFAULT_SCENE_AVATAR)
    expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">')).toBe(true)
    expect(svg.endsWith('</svg>')).toBe(true)
  })

  it('is deterministic', () => {
    expect(renderSceneAvatarSvg(DEFAULT_SCENE_AVATAR)).toBe(renderSceneAvatarSvg({ ...DEFAULT_SCENE_AVATAR }))
  })

  it('renders every scene with every sky', () => {
    for (const recipe of everyView) {
      const label = Object.values(recipe).join(' ')
      const svg = renderSceneAvatarSvg(recipe)
      expect(svg, label).not.toMatch(/NaN|undefined|null|Infinity/)
      const defined = ids(svg)
      expect(new Set(defined).size, label).toBe(defined.length)
      for (const ref of references(svg)) expect(defined, label).toContain(ref)
      expect(svg.length, label).toBeLessThan(25_000)
    }
  })

  it('changes every scene with each option', () => {
    for (const scene of AVATAR_SCENES)
      for (const [key, values] of Object.entries(OPTIONS)) {
        const outputs = values.map((value) => renderSceneAvatarSvg({ ...DEFAULT_SCENE_AVATAR, scene, [key]: value }))
        expect(new Set(outputs).size, `${scene} ${key}`).toBe(values.length)
      }
  })

  it('prefixes every id with a safe uid', () => {
    const svg = renderSceneAvatarSvg(DEFAULT_SCENE_AVATAR, { uid: '«r1»"><script>' })
    expect(svg).not.toContain('<script')
    expect(ids(svg).every((id) => id?.startsWith('r1script-'))).toBe(true)
    expect(ids(renderSceneAvatarSvg(DEFAULT_SCENE_AVATAR, { uid: '«»' }))[0]).toMatch(/^av-/)
  })

  it('falls back to safe values for tampered input', () => {
    const tampered = { ...DEFAULT_SCENE_AVATAR, scene: 'constructor', time: '"/><script>' } as unknown
    expect(renderSceneAvatarSvg(tampered as SceneAvatarRecipe)).toBe(renderSceneAvatarSvg(DEFAULT_SCENE_AVATAR))
  })
})
