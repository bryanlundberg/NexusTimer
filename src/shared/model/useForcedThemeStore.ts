import { create } from 'zustand'
import type { ColorSchemeMode } from '@/shared/lib/colorScheme'

interface ForcedThemeState {
  mode: ColorSchemeMode | null
}

export const useForcedThemeStore = create<ForcedThemeState>()(() => ({ mode: null }))
