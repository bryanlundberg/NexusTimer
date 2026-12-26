import { COLORWAYS } from '@/entities/profile-style/model/colorways'
import type { StyleColor, StyleEmblem, StyleFrame, StylePlate } from '@/entities/profile-style/model/types'

export const PLATE_LABELS: Record<StylePlate, string> = {
  none: 'Fade',
  mosaic: 'Mosaic',
  slices: 'Slices',
  notation: 'Notation',
  halftone: 'Halftone',
  isometric: 'Isometric',
  blueprint: 'Blueprint',
  splits: 'Splits',
  carbon: 'Carbon',
  field: 'Magnetic field',
  prism: 'Prism',
  tps: 'TPS',
  stickers: 'Loose stickers',
  nets: 'Nets',
  loops: 'Loops',
  gears: 'Gears',
  clocks: 'Clocks',
  penta: 'Penta',
  circuit: 'Circuit',
  pop: 'Pop',
  rush: 'Rush',
  kaleido: 'Kaleido',
  tape: 'Tape',
  silk: 'Silk',
  glass: 'Stained glass'
}

export const FRAME_LABELS: Record<Exclude<StyleFrame, 'none'>, string> = {
  halo: 'Halo',
  reticle: 'Reticle',
  layer: 'U layer',
  nexus: 'Nexus',
  stackmat: 'Stackmat',
  core: 'Core',
  maglev: 'Maglev',
  square1: 'Square-1',
  megaminx: 'Megaminx',
  pyraminx: 'Pyraminx',
  notation: 'T perm',
  pulse: 'Pulse',
  orbit: 'Orbit',
  laurel: 'Laurel',
  shards: 'Shards'
}

export const EMBLEM_LABELS: Record<Exclude<StyleEmblem, 'none'>, string> = {
  cube: 'Cube',
  pyraminx: 'Pyraminx',
  megaminx: 'Megaminx',
  skewb: 'Skewb',
  square1: 'Square-1',
  clock: 'Clock'
}

export const colorLabel = (color: StyleColor) => COLORWAYS[color].label
