import type { PointerEvent } from 'react'

const PLAY = 'data-style-play'

export function replayFrame({ currentTarget }: PointerEvent<HTMLElement>) {
  if (currentTarget.getAnimations({ subtree: true }).length) return

  currentTarget.removeAttribute(PLAY)
  void currentTarget.offsetWidth
  currentTarget.setAttribute(PLAY, '')
}
