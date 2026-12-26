import * as z from 'zod'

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
  'stickers',
  'nets',
  'loops',
  'gears',
  'clocks',
  'penta',
  'circuit',
  'pop',
  'rush',
  'kaleido',
  'tape',
  'silk',
  'glass'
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

export const STYLE_FINISHES = [
  'matte',
  'frosted',
  'gloss',
  'uv',
  'led',
  'glitter',
  'brushed',
  'holo',
  'crystal'
] as const
export type StyleFinish = (typeof STYLE_FINISHES)[number]

export const STYLE_EFFECTS = ['none', 'shine', 'turn', 'wave', 'burst', 'chase', 'spin', 'snap'] as const
export type StyleEffect = (typeof STYLE_EFFECTS)[number]

export const profileStyleSchema = z
  .object({
    plastic: z.enum(STYLE_PLASTICS),
    color: z.enum(STYLE_COLORS),
    plate: z.enum(STYLE_PLATES),
    frame: z.enum(STYLE_FRAMES),
    name: z.enum(STYLE_NAMES),
    emblem: z.enum(STYLE_EMBLEMS),
    finish: z.enum(STYLE_FINISHES),
    effect: z.enum(STYLE_EFFECTS).default('shine')
  })
  .strict()

export type ProfileStyle = z.infer<typeof profileStyleSchema>
