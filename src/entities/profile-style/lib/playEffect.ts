import type { MouseEvent, PointerEvent } from 'react'
import type { StyleEffect } from '../model/types'
import { burst } from './effects/burst'
import { chase } from './effects/chase'
import { type Effect, type EffectRun, findScene } from './effects/scene'
import { shine, sweepFinish } from './effects/shine'
import { snap } from './effects/snap'
import { spin } from './effects/spin'
import { turn } from './effects/turn'
import { wave } from './effects/wave'

const EFFECTS: Record<Exclude<StyleEffect, 'none'>, { play: Effect; pose: number }> = {
  shine: { play: shine, pose: 780 },
  turn: { play: turn, pose: 400 },
  wave: { play: wave, pose: 860 },
  burst: { play: burst, pose: 380 },
  chase: { play: chase, pose: 900 },
  spin: { play: spin, pose: 130 },
  snap: { play: snap, pose: 960 }
}

const running = new WeakMap<Element, EffectRun>()
const stills = new WeakMap<Element, { show: (duration: number) => void; hide: () => void }>()

const hostOf = (surface: Element | null) =>
  surface?.querySelector('[data-style-stage]') ?? surface?.querySelector('[data-style-light]')

const start = (surface: Element, effect: StyleEffect): EffectRun | null => {
  if (effect === 'none') return null
  const light = effect === 'shine' && surface.querySelector('[data-style-light]')
  if (light) return sweepFinish(light)
  const scene = findScene(surface)
  return scene && EFFECTS[effect].play(scene)
}

const end = ({ animations, layer }: EffectRun) => {
  animations.forEach((animation) => animation.cancel())
  layer?.remove()
}

export function playEffect(surface: Element | null, effect: StyleEffect) {
  const host = hostOf(surface)
  if (!surface || !host || running.has(host)) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  stills.get(host)?.hide()
  const run = start(surface, effect)
  if (!run) return

  running.set(host, run)
  void Promise.allSettled(run.animations.map(({ finished }) => finished)).then(() => {
    if (running.get(host) !== run) return
    running.delete(host)
    end(run)
    stills.get(host)?.show(300)
  })
}

export function replayEffect(surface: Element | null, effect: StyleEffect) {
  const host = hostOf(surface)
  const run = host && running.get(host)
  if (run) {
    running.delete(host)
    end(run)
  }
  playEffect(surface, effect)
}

export function poseEffect(stage: Element | null, effect: StyleEffect) {
  const surface = stage?.parentElement
  if (!stage || !surface || effect === 'none') return

  let still: EffectRun | null = null
  const hide = () => {
    if (still) end(still)
    still = null
  }
  const show = (duration: number) => {
    hide()
    still = start(surface, effect)
    still?.animations.forEach((animation) => {
      animation.pause()
      animation.currentTime = EFFECTS[effect].pose
    })
    if (duration) still?.layer?.animate({ opacity: [0, 1] }, duration)
  }
  const observer = new ResizeObserver(() => running.has(stage) || show(0))

  stills.set(stage, { show, hide })
  observer.observe(stage)

  return () => {
    observer.disconnect()
    stills.delete(stage)
    hide()
  }
}

export const playOnHover =
  (effect: StyleEffect) =>
  ({ pointerType, currentTarget }: PointerEvent<HTMLElement>) => {
    if (pointerType !== 'touch') playEffect(currentTarget, effect)
  }

export const playOnTap =
  (effect: StyleEffect) =>
  ({ nativeEvent, currentTarget }: MouseEvent<HTMLElement>) => {
    const isTouch = (nativeEvent as globalThis.PointerEvent).pointerType === 'touch'
    if (isTouch || window.matchMedia('(hover: none)').matches) playEffect(currentTarget, effect)
  }
