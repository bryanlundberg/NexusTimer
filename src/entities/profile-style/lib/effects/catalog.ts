import type { StyleEffect } from '../../model/types'
import { burst } from './burst'
import { chase } from './chase'
import { shine } from './shine'
import { snap } from './snap'
import { spin } from './spin'
import { turn } from './turn'
import { wave } from './wave'
import type { Effect } from './scene'

type EffectName = Exclude<StyleEffect, 'none'>

const ready = new Map<EffectName, Effect>([
  ['shine', shine],
  ['turn', turn],
  ['wave', wave],
  ['burst', burst],
  ['chase', chase],
  ['spin', spin],
  ['snap', snap]
])

const LOADERS: Partial<Record<EffectName, () => Promise<Effect>>> = {
  rain: () => import('./rain').then((file) => file.rain),
  thunder: () => import('./thunder').then((file) => file.thunder),
  petals: () => import('./petals').then((file) => file.petals),
  tide: () => import('./tide').then((file) => file.tide),
  fireworks: () => import('./fireworks').then((file) => file.fireworks),
  glitch: () => import('./glitch').then((file) => file.glitch),
  fireflies: () => import('./fireflies').then((file) => file.fireflies),
  vortex: () => import('./vortex').then((file) => file.vortex),
  'ink-splash': () => import('./inkSplash').then((file) => file.inkSplash),
  shatter: () => import('./shatter').then((file) => file.shatter),
  comet: () => import('./comet').then((file) => file.comet),
  'paper-flock': () => import('./paperFlock').then((file) => file.paperFlock),
  bloom: () => import('./bloom').then((file) => file.bloom),
  portal: () => import('./portal').then((file) => file.portal),
  curtain: () => import('./curtain').then((file) => file.curtain),
  'brush-ribbon': () => import('./brushRibbon').then((file) => file.brushRibbon)
}

export const EFFECT_POSES: Record<EffectName, number> = {
  shine: 780,
  turn: 400,
  wave: 860,
  burst: 380,
  chase: 900,
  spin: 130,
  snap: 960,
  rain: 1150,
  thunder: 800,
  petals: 1200,
  tide: 1050,
  fireworks: 1000,
  glitch: 720,
  fireflies: 1450,
  vortex: 900,
  'ink-splash': 920,
  shatter: 1150,
  comet: 1500,
  'paper-flock': 1200,
  bloom: 1600,
  portal: 860,
  curtain: 1820,
  'brush-ribbon': 1180
}

export const readyEffect = (name: EffectName) => ready.get(name)

export async function loadEffect(name: EffectName): Promise<Effect | undefined> {
  const effect = ready.get(name) ?? (await LOADERS[name]?.().catch(() => undefined))
  if (effect) ready.set(name, effect)
  return effect
}
