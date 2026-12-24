import { useContext } from 'react'
import { monthsFromSeed, styleFromSeed } from '../lib/styleFromSeed'
import { ProfileStylePreview } from './profileStylePreview'
import type { StyledProfile } from './types'
import { useProfileStyleStore } from './useProfileStyleStore'

export function useProfileStyle(userId: string): StyledProfile | null {
  const preview = useContext(ProfileStylePreview)
  const saved = useProfileStyleStore((state) => state.saved[userId])
  const community = useProfileStyleStore((state) => state.community)

  if (preview?.userId === userId) return preview.styled
  if (saved) return saved
  return community ? { style: styleFromSeed(userId), months: monthsFromSeed(userId) } : null
}
