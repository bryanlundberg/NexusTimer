import { useState } from 'react'
import { plusMonths, type StyleOwner } from '@/entities/profile-style/lib/accountStyle'
import { DEFAULT_STYLE, normalizeStyle } from '@/entities/profile-style/lib/normalizeStyle'
import { randomStyle } from '@/entities/profile-style/lib/randomStyle'
import type { ProfileStyle, StyleSlot, StyledProfile } from '@/entities/profile-style/model/types'
import { useProfileStyleStore } from '@/entities/profile-style/model/useProfileStyleStore'

export const STUDIO_TABS = ['sets', 'color', 'plate', 'frame', 'name', 'emblem', 'finish', 'effect'] as const
export type StudioTab = (typeof STUDIO_TABS)[number]

const firstDraft = ({ plus, profileStyle }: StyleOwner, kept?: StyledProfile): StyledProfile => ({
  style: profileStyle ? normalizeStyle(profileStyle) : (kept?.style ?? DEFAULT_STYLE),
  months: plus ? plusMonths(plus.since) : (kept?.months ?? 0)
})

export function useStyleStudio(user: StyleOwner) {
  const kept = useProfileStyleStore((state) => state.saved[user._id])
  const [draft, setDraft] = useState(() => firstDraft(user, kept))
  const [tab, setTab] = useState<StudioTab>('sets')

  const setStyle = (style: ProfileStyle) => setDraft((current) => ({ ...current, style }))

  const change = <Slot extends StyleSlot>(slot: Slot, option: ProfileStyle[Slot]) =>
    setDraft((current) => ({ ...current, style: { ...current.style, [slot]: option } }))

  const setMonths = (months: number) => setDraft((current) => ({ ...current, months }))

  const scramble = () => setStyle(randomStyle(Math.random))

  return { draft, tab, setTab, setStyle, change, setMonths, scramble }
}
