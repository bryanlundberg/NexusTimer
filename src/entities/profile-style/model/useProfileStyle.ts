import { useContext } from 'react'
import { accountStyle, type StyleOwner } from '../lib/accountStyle'
import { monthsFromSeed, styleFromSeed } from '../lib/styleFromSeed'
import { ProfileStylePreview } from './profileStylePreview'
import type { StyledProfile } from './types'
import { useProfileStyleStore } from './useProfileStyleStore'

export function useProfileStyle(user: StyleOwner): StyledProfile | null {
  const preview = useContext(ProfileStylePreview)
  const draft = useProfileStyleStore((state) => state.saved[user._id])
  const community = useProfileStyleStore((state) => state.community)

  if (preview?.userId === user._id) return preview.styled
  const styled = accountStyle(user) ?? draft
  if (styled) return styled
  return community ? { style: styleFromSeed(user._id), months: monthsFromSeed(user._id) } : null
}
