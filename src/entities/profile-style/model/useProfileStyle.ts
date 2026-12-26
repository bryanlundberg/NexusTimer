import { useContext } from 'react'
import { accountStyle, type StyleOwner } from '../lib/accountStyle'
import { ProfileStylePreview } from './profileStylePreview'
import type { StyledProfile } from './types'
import { useProfileStyleStore } from './useProfileStyleStore'

export function useProfileStyle(user: StyleOwner): StyledProfile | null {
  const preview = useContext(ProfileStylePreview)
  const draft = useProfileStyleStore((state) => state.saved[user._id])

  if (preview?.userId === user._id) return preview.styled
  return accountStyle(user) ?? draft ?? null
}
