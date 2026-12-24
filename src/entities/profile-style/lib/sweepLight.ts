import type { PointerEvent } from 'react'

const PASS: KeyframeAnimationOptions = {
  duration: 1800,
  easing: 'cubic-bezier(0.45, 0, 0.15, 1)',
  pseudoElement: '::before'
}

export function sweepLight(surface: Element | null) {
  const light = surface?.querySelector('[data-style-light]')
  if (!light || light.getAnimations({ subtree: true }).length > 0) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  light.animate({ translate: ['0%', '50%'] }, PASS)
}

export function sweepOnHover({ pointerType, currentTarget }: PointerEvent<HTMLElement>) {
  if (pointerType !== 'touch') sweepLight(currentTarget)
}
