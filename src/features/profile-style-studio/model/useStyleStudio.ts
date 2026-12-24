import { useState } from 'react'
import { DEFAULT_STYLE } from '@/entities/profile-style/lib/normalizeStyle'
import { randomStyle } from '@/entities/profile-style/lib/styleFromSeed'
import type { ProfileStyle, StyleSlot, StyledProfile } from '@/entities/profile-style/model/types'

export const STUDIO_TABS = ['sets', 'color', 'plate', 'frame', 'name', 'emblem', 'finish'] as const
export type StudioTab = (typeof STUDIO_TABS)[number]

const FIRST_DRAFT: StyledProfile = { style: DEFAULT_STYLE, months: 12 }

export function useStyleStudio(saved: StyledProfile | null) {
  const [draft, setDraft] = useState<StyledProfile>(saved ?? FIRST_DRAFT)
  const [tab, setTab] = useState<StudioTab>('sets')

  const setStyle = (style: ProfileStyle) => setDraft((current) => ({ ...current, style }))

  const change = <Slot extends StyleSlot>(slot: Slot, option: ProfileStyle[Slot]) =>
    setDraft((current) => ({ ...current, style: { ...current.style, [slot]: option } }))

  const setMonths = (months: number) => setDraft((current) => ({ ...current, months }))

  const scramble = () => setStyle(randomStyle(Math.random))

  return { draft, tab, setTab, setStyle, change, setMonths, scramble }
}
