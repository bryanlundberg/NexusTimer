import * as z from 'zod'

export const STYLE_PLASTICS = ['black', 'white', 'stickerless', 'tinted', 'pastel', 'ivory'] as const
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
  'classic',
  'phoenix',
  'watermelon',
  'pumpkin',
  'citrus',
  'peach',
  'rosegold',
  'sakura',
  'arcade',
  'royal',
  'galaxy',
  'lavender',
  'denim',
  'nautical',
  'peacock',
  'mint',
  'emerald',
  'matcha',
  'olive',
  'dune',
  'mocha'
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
  'glass',
  'marble',
  'aurora',
  'canyon',
  'nebula',
  'current',
  'cutouts',
  'mirage',
  'peacock',
  'storm',
  'ridges',
  'lava',
  'reef',
  'fluted-glass',
  'coral-maze',
  'ribbon-weave',
  'ink-bloom',
  'riso',
  'chrome',
  'string-art',
  'black-hole',
  'koi-pond',
  'dragon-gaze',
  'great-wave',
  'moon-valley',
  'glow-shrooms',
  'neon-rain'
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
  'shards',
  'eclipse',
  'flames',
  'melt',
  'wings',
  'serpent',
  'lotus',
  'enso',
  'horns',
  'kraken',
  'zodiac',
  'braid',
  'glitch',
  'dragon',
  'kitsune',
  'koi',
  'moth',
  'briar',
  'reaper',
  'jester',
  'mercury',
  'neon-sign',
  'kintsugi',
  'impossible',
  'moebius',
  'deco',
  'vinyl'
] as const
export type StyleFrame = (typeof STYLE_FRAMES)[number]

export const STYLE_NAMES = [
  'plain',
  'duo',
  'layers',
  'foil',
  'glow',
  'sticker',
  'split',
  'horizon',
  'stripes',
  'facets',
  'block',
  'echo',
  'glitch',
  'marker',
  'tag'
] as const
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
  'crystal',
  'dew',
  'crackle',
  'linen',
  'engraved',
  'comic',
  'scanlines',
  'leak'
] as const
export type StyleFinish = (typeof STYLE_FINISHES)[number]

export const STYLE_EFFECTS = [
  'none',
  'shine',
  'turn',
  'wave',
  'burst',
  'chase',
  'spin',
  'snap',
  'rain',
  'thunder',
  'petals',
  'tide',
  'fireworks',
  'glitch',
  'fireflies',
  'vortex',
  'ink-splash',
  'shatter',
  'comet',
  'paper-flock',
  'bloom',
  'portal',
  'curtain',
  'brush-ribbon'
] as const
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
