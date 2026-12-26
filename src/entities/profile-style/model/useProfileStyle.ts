import { useContext } from 'react'
import { accountStyle, type StyleOwner } from '../lib/accountStyle'
import { ProfileStylePreview } from './profileStylePreview'
import type { StyledProfile } from './types'

export function useProfileStyle(user: StyleOwner): StyledProfile | null {
  const preview = useContext(ProfileStylePreview)
  return preview?.userId === user._id ? preview.styled : accountStyle(user)
}
