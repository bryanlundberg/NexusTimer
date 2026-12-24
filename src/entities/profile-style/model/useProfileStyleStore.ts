import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { normalizeSaved } from '../lib/normalizeStyle'
import type { StyledProfile } from './types'

interface ProfileStyleState {
  saved: Record<string, StyledProfile>
  community: boolean
  save: (userId: string, styled: StyledProfile) => void
  remove: (userId: string) => void
  setCommunity: (community: boolean) => void
}

export const useProfileStyleStore = create<ProfileStyleState>()(
  persist(
    (set) => ({
      saved: {},
      community: false,
      save: (userId, styled) => set((state) => ({ saved: { ...state.saved, [userId]: styled } })),
      remove: (userId) =>
        set((state) => ({ saved: Object.fromEntries(Object.entries(state.saved).filter(([id]) => id !== userId)) })),
      setCommunity: (community) => set({ community })
    }),
    {
      name: 'profile-style',
      merge: (persisted, current) => {
        const stored = (persisted ?? {}) as Partial<ProfileStyleState>
        return { ...current, community: stored.community === true, saved: normalizeSaved(stored.saved) }
      }
    }
  )
)
