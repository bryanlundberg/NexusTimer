import { STYLE_OPTIONS, type ProfileStyle, type StyleSlot } from '../model/types'

const SLOTS = Object.keys(STYLE_OPTIONS) as StyleSlot[]

export function randomStyle(random: () => number): ProfileStyle {
  const picks = SLOTS.map((slot) => {
    const options = STYLE_OPTIONS[slot].filter((option) => option !== 'none')
    return [slot, options[Math.floor(random() * options.length)]]
  })
  return Object.fromEntries(picks) as ProfileStyle
}
