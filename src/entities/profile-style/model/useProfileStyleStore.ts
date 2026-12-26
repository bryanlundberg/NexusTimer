import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { normalizeSaved } from '../lib/normalizeStyle'
import type { StyledProfile } from './types'

interface ProfileStyleState {
  saved: Record<string, StyledProfile>
  save: (userId: string, styled: StyledProfile) => void
  remove: (userId: string) => void
}

export const useProfileStyleStore = create<ProfileStyleState>()(
  persist(
    (set) => ({
      saved: {},
      save: (userId, styled) => set((state) => ({ saved: { ...state.saved, [userId]: styled } })),
      remove: (userId) =>
        set((state) => ({ saved: Object.fromEntries(Object.entries(state.saved).filter(([id]) => id !== userId)) }))
    }),
    {
      name: 'profile-style',
      merge: (persisted, current) => ({
        ...current,
        saved: normalizeSaved((persisted as Partial<ProfileStyleState> | undefined)?.saved)
      })
    }
  )
)
