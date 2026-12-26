import type {
  ProfileStyle,
  StyleColor,
  StyleEffect,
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
  finish: StyleFinish,
  effect: StyleEffect
): StyleSet => ({
  id: label.toLowerCase().replaceAll(' ', '-'),
  label,
  style: { plastic, color, plate, frame, name, emblem, finish, effect }
})

export const STYLE_SETS: readonly StyleSet[] = [
  set('Molten gold', 'black', 'gold', 'marble', 'deco', 'horizon', 'cube', 'engraved', 'curtain'),
  set('Northern lights', 'black', 'jade', 'aurora', 'zodiac', 'glow', 'skewb', 'matte', 'comet'),
  set('Dragon lair', 'black', 'jade', 'dragon-gaze', 'dragon', 'duo', 'megaminx', 'matte', 'thunder'),
  set('Event horizon', 'black', 'ember', 'black-hole', 'eclipse', 'foil', 'cube', 'matte', 'vortex'),
  set('Deep water', 'tinted', 'galaxy', 'reef', 'kraken', 'layers', 'pyraminx', 'dew', 'tide'),
  set('Koi garden', 'ivory', 'phoenix', 'koi-pond', 'koi', 'duo', 'skewb', 'dew', 'rain'),
  set('Downtown', 'black', 'arcade', 'neon-rain', 'neon-sign', 'glitch', 'cube', 'scanlines', 'glitch'),
  set('Fairy ring', 'tinted', 'orchid', 'glow-shrooms', 'moth', 'glow', 'skewb', 'matte', 'fireflies'),
  set('Full moon', 'black', 'sunset', 'moon-valley', 'kitsune', 'foil', 'cube', 'matte', 'paper-flock'),
  set('Quicksilver', 'black', 'arctic', 'chrome', 'mercury', 'split', 'square1', 'crystal', 'shatter'),
  set('Paper theater', 'pastel', 'arcade', 'cutouts', 'jester', 'block', 'square1', 'crumpled', 'brush-ribbon'),
  set('Rose garden', 'black', 'watermelon', 'peacock', 'briar', 'duo', 'megaminx', 'leak', 'bloom'),
  set('World record', 'black', 'gold', 'isometric', 'laurel', 'foil', 'cube', 'gloss', 'burst'),
  set('Neon sign', 'black', 'orchid', 'tps', 'halo', 'glow', 'cube', 'led', 'chase'),
  set('Race day', 'white', 'crimson', 'carbon', 'stackmat', 'plain', 'clock', 'gloss', 'shine'),
  set('Workshop', 'stickerless', 'cobalt', 'blueprint', 'notation', 'plain', 'cube', 'matte', 'turn'),
  set('First frost', 'stickerless', 'arctic', 'mosaic', 'shards', 'duo', 'skewb', 'frosted', 'wave'),
  set('Solved', 'black', 'classic', 'mosaic', 'layer', 'plain', 'cube', 'matte', 'turn'),
  set('Toxic waste', 'stickerless', 'toxic', 'notation', 'core', 'sticker', 'pyraminx', 'matte', 'spin'),
  set('Spectrum', 'black', 'iris', 'prism', 'pulse', 'foil', 'skewb', 'uv', 'shine'),
  set('Deep sea', 'black', 'lagoon', 'field', 'maglev', 'glow', 'megaminx', 'led', 'snap'),
  set('Candy shop', 'stickerless', 'bubblegum', 'stickers', 'square1', 'sticker', 'square1', 'gloss', 'burst'),
  set('Golden hour', 'stickerless', 'sunset', 'slices', 'megaminx', 'duo', 'megaminx', 'frosted', 'turn'),
  set('Blackout', 'black', 'graphite', 'carbon', 'reticle', 'plain', 'cube', 'gloss', 'shine'),
  set('Rainforest', 'black', 'jade', 'splits', 'orbit', 'duo', 'cube', 'frosted', 'wave'),
  set('Molten core', 'black', 'ember', 'slices', 'pyraminx', 'foil', 'pyraminx', 'led', 'chase'),
  set('High voltage', 'stickerless', 'volt', 'halftone', 'nexus', 'layers', 'cube', 'matte', 'spin'),
  set('Copper wire', 'black', 'copper', 'field', 'core', 'layers', 'clock', 'frosted', 'snap'),
  set('Cathedral', 'black', 'sunset', 'glass', 'layer', 'foil', 'skewb', 'crystal', 'shine'),
  set('Red carpet', 'stickerless', 'crimson', 'silk', 'halo', 'glow', 'cube', 'glitter', 'wave'),
  set('Clockwork', 'white', 'copper', 'gears', 'core', 'duo', 'clock', 'brushed', 'spin'),
  set('Motherboard', 'black', 'jade', 'circuit', 'reticle', 'layers', 'cube', 'led', 'chase'),
  set('Mermaid', 'stickerless', 'lagoon', 'penta', 'megaminx', 'duo', 'megaminx', 'glitter', 'wave'),
  set('Kaleidoscope', 'white', 'orchid', 'kaleido', 'pulse', 'foil', 'skewb', 'gloss', 'turn'),
  set('Caution tape', 'stickerless', 'gold', 'tape', 'stackmat', 'plain', 'clock', 'gloss', 'snap'),
  set('Cube pop', 'stickerless', 'toxic', 'pop', 'nexus', 'sticker', 'cube', 'uv', 'burst')
]
