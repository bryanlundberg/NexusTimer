export const STYLE_PLASTICS = ['black', 'white', 'stickerless'] as const
export type StylePlastic = (typeof STYLE_PLASTICS)[number]

export const STYLE_COLORS = [
  'cobalt',
  'lagoon',
  'arctic',
  'jade',
  'toxic',
  'volt',
  'gold',
  'ember',
  'crimson',
  'sunset',
  'bubblegum',
  'orchid',
  'iris',
  'copper',
  'graphite',
  'classic'
] as const
export type StyleColor = (typeof STYLE_COLORS)[number]

export const STYLE_PLATES = [
  'none',
  'mosaic',
  'slices',
  'notation',
  'halftone',
  'isometric',
  'blueprint',
  'splits',
  'carbon',
  'field',
  'prism',
  'tps',
  'stickers'
] as const
export type StylePlate = (typeof STYLE_PLATES)[number]

export const STYLE_FRAMES = [
  'none',
  'halo',
  'reticle',
  'layer',
  'nexus',
  'stackmat',
  'core',
  'maglev',
  'square1',
  'megaminx',
  'pyraminx',
  'notation',
  'pulse',
  'orbit',
  'laurel',
  'shards'
] as const
export type StyleFrame = (typeof STYLE_FRAMES)[number]

export const STYLE_NAMES = ['plain', 'duo', 'layers', 'foil', 'glow', 'sticker'] as const
export type StyleName = (typeof STYLE_NAMES)[number]

export const STYLE_EMBLEMS = ['none', 'cube', 'pyraminx', 'megaminx', 'skewb', 'square1', 'clock'] as const
export type StyleEmblem = (typeof STYLE_EMBLEMS)[number]

export const STYLE_FINISHES = ['matte', 'frosted', 'gloss', 'uv', 'led'] as const
export type StyleFinish = (typeof STYLE_FINISHES)[number]

export interface ProfileStyle {
  plastic: StylePlastic
  color: StyleColor
  plate: StylePlate
  frame: StyleFrame
  name: StyleName
  emblem: StyleEmblem
  finish: StyleFinish
}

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
  finish: STYLE_FINISHES
} as const satisfies { [Slot in StyleSlot]: readonly ProfileStyle[Slot][] }

export const STYLE_COMBINATIONS = Object.values(STYLE_OPTIONS).reduce((total, options) => total * options.length, 1)
