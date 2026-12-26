import type { ReactNode } from 'react'
import type { StyleFrame } from '../model/types'
import { AvatarFrame } from './AvatarFrame'

const OVERHANG = `${((120 - 84) / 2 / 84) * -100}%`

interface FramedAvatarProps {
  frame: StyleFrame
  seed: string
  children: ReactNode
}

export function FramedAvatar({ frame, seed, children }: FramedAvatarProps) {
  if (frame === 'none') return children

  return (
    <span data-style-avatar="" className="relative isolate block w-fit shrink-0 rounded-full">
      <span aria-hidden data-style-frame="" className="absolute -z-10" style={{ inset: OVERHANG }}>
        <AvatarFrame frame={frame} layer="back" seed={seed} />
      </span>
      {children}
      <span aria-hidden data-style-frame="" className="pointer-events-none absolute z-10" style={{ inset: OVERHANG }}>
        <AvatarFrame frame={frame} layer="front" seed={seed} />
      </span>
    </span>
  )
}
