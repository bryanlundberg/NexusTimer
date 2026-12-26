import {
  type ProfileStyle,
  STYLE_COLORS,
  STYLE_EFFECTS,
  STYLE_EMBLEMS,
  STYLE_FINISHES,
  STYLE_FRAMES,
  STYLE_NAMES,
  STYLE_PLASTICS,
  STYLE_PLATES
} from '@nexustimer/contracts'

export {
  type ProfileStyle,
  STYLE_COLORS,
  STYLE_EFFECTS,
  STYLE_EMBLEMS,
  STYLE_FINISHES,
  STYLE_FRAMES,
  STYLE_NAMES,
  STYLE_PLASTICS,
  STYLE_PLATES,
  type StyleColor,
  type StyleEffect,
  type StyleEmblem,
  type StyleFinish,
  type StyleFrame,
  type StyleName,
  type StylePlastic,
  type StylePlate
} from '@nexustimer/contracts'

export interface StyledProfile {
  style: ProfileStyle
  months: number
}

export type StyleSlot = keyof ProfileStyle

export const STYLE_OPTIONS = {
  plastic: STYLE_PLASTICS,
  color: STYLE_COLORS,
  plate: STYLE_PLATES,
  frame: STYLE_FRAMES,
  name: STYLE_NAMES,
  emblem: STYLE_EMBLEMS,
  finish: STYLE_FINISHES,
  effect: STYLE_EFFECTS
} as const satisfies { [Slot in StyleSlot]: readonly ProfileStyle[Slot][] }

export const STYLE_COMBINATIONS = Object.values(STYLE_OPTIONS).reduce((total, options) => total * options.length, 1)
