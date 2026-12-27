import type { AvatarTime } from '@nexustimer/contracts'
import { relight } from './color'
import type { Paints } from './paint'

export type Brush = Omit<Paints, 'defs'> & {
  time: AvatarTime
  color: (own: string, day?: string) => string
  light: (lit: string, day: string) => string
}

export type Orb = { x: number; y: number; r: number; sun?: readonly [string, string]; striped?: boolean }

export type Scene = {
  time: AvatarTime
  sky: readonly string[]
  orb: Orb
  clouds: readonly (readonly [x: number, y: number, scale: number])[]
  meteor?: readonly [x: number, y: number]
  space?: boolean
  draw: (brush: Brush) => string
}

export function createBrush({ linear, radial, clip }: Paints, time: AvatarTime, ownTime: AvatarTime): Brush {
  return {
    linear,
    radial,
    clip,
    time,
    color: (own, day = own) => (time === ownTime ? own : relight(day, time)),
    light: (lit, day) => (time === 'day' ? day : lit)
  }
}
