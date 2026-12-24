import type {
  ProfileStyle,
  StyleColor,
  StyleEmblem,
  StyleFinish,
  StyleFrame,
  StyleName,
  StylePlastic,
  StylePlate
} from '@/entities/profile-style/model/types'

export interface StyleSet {
  id: string
  label: string
  style: ProfileStyle
}

const set = (
  label: string,
  plastic: StylePlastic,
  color: StyleColor,
  plate: StylePlate,
  frame: StyleFrame,
  name: StyleName,
  emblem: StyleEmblem,
  finish: StyleFinish
): StyleSet => ({
  id: label.toLowerCase().replaceAll(' ', '-'),
  label,
  style: { plastic, color, plate, frame, name, emblem, finish }
})

export const STYLE_SETS: readonly StyleSet[] = [
  set('World record', 'black', 'gold', 'isometric', 'laurel', 'foil', 'cube', 'gloss'),
  set('Neon sign', 'black', 'orchid', 'tps', 'halo', 'glow', 'cube', 'led'),
  set('Race day', 'white', 'crimson', 'carbon', 'stackmat', 'plain', 'clock', 'gloss'),
  set('Workshop', 'stickerless', 'cobalt', 'blueprint', 'notation', 'plain', 'cube', 'matte'),
  set('First frost', 'stickerless', 'arctic', 'mosaic', 'shards', 'duo', 'skewb', 'frosted'),
  set('Solved', 'black', 'classic', 'mosaic', 'layer', 'plain', 'cube', 'matte'),
  set('Toxic waste', 'stickerless', 'toxic', 'notation', 'core', 'sticker', 'pyraminx', 'matte'),
  set('Spectrum', 'black', 'iris', 'prism', 'pulse', 'foil', 'skewb', 'uv'),
  set('Deep sea', 'black', 'lagoon', 'field', 'maglev', 'glow', 'megaminx', 'led'),
  set('Candy shop', 'stickerless', 'bubblegum', 'stickers', 'square1', 'sticker', 'square1', 'gloss'),
  set('Golden hour', 'stickerless', 'sunset', 'slices', 'megaminx', 'duo', 'megaminx', 'frosted'),
  set('Blackout', 'black', 'graphite', 'carbon', 'reticle', 'plain', 'cube', 'gloss'),
  set('Rainforest', 'black', 'jade', 'splits', 'orbit', 'duo', 'cube', 'frosted'),
  set('Molten core', 'black', 'ember', 'slices', 'pyraminx', 'foil', 'pyraminx', 'led'),
  set('High voltage', 'stickerless', 'volt', 'halftone', 'nexus', 'layers', 'cube', 'matte'),
  set('Copper wire', 'black', 'copper', 'field', 'core', 'layers', 'clock', 'frosted')
]
