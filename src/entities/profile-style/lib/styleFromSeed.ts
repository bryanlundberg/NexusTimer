import { EMBLEM_TIERS } from '../model/emblem-tiers'
import { STYLE_OPTIONS, type ProfileStyle, type StyleSlot } from '../model/types'
import { seededRandom } from './seeded-random'

const SLOTS = Object.keys(STYLE_OPTIONS) as StyleSlot[]

export function randomStyle(random: () => number): ProfileStyle {
  const picks = SLOTS.map((slot) => {
    const options = STYLE_OPTIONS[slot].filter((option) => option !== 'none')
    return [slot, options[Math.floor(random() * options.length)]]
  })
  return Object.fromEntries(picks) as ProfileStyle
}

export const styleFromSeed = (seed: string): ProfileStyle => randomStyle(seededRandom(`style:${seed}`))

export const monthsFromSeed = (seed: string): number =>
  EMBLEM_TIERS[Math.floor(seededRandom(`months:${seed}`)() * EMBLEM_TIERS.length)].months
