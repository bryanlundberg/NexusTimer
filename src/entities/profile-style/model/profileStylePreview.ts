import { createContext } from 'react'
import type { StyledProfile } from './types'

interface ProfileStylePreviewValue {
  userId: string
  styled: StyledProfile
}

export const ProfileStylePreview = createContext<ProfileStylePreviewValue | null>(null)
