import { STYLE_OPTIONS, type ProfileStyle, type StyleSlot, type StyledProfile } from '../model/types'

export const DEFAULT_STYLE: ProfileStyle = {
  plastic: 'black',
  color: 'cobalt',
  plate: 'mosaic',
  frame: 'nexus',
  name: 'plain',
  emblem: 'cube',
  finish: 'matte',
  effect: 'shine'
}

const SLOTS = Object.keys(STYLE_OPTIONS) as StyleSlot[]

export function normalizeStyle(value: unknown): ProfileStyle {
  const source = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const entries = SLOTS.map((slot) => {
    const options: readonly unknown[] = STYLE_OPTIONS[slot]
    return [slot, options.includes(source[slot]) ? source[slot] : DEFAULT_STYLE[slot]]
  })
  return Object.fromEntries(entries) as ProfileStyle
}

export function normalizeSaved(value: unknown): Record<string, StyledProfile> {
  if (!value || typeof value !== 'object') return {}
  return Object.fromEntries(
    Object.entries(value as Record<string, Partial<StyledProfile> | null>)
      .filter(([, saved]) => saved && typeof saved === 'object')
      .map(([userId, saved]) => [
        userId,
        { style: normalizeStyle(saved?.style), months: Math.max(0, Math.round(Number(saved?.months) || 0)) }
      ])
  )
}
