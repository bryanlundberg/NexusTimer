import type { Plus, ProfileStyle } from '@nexustimer/contracts'
import type { CubingMethod } from '@/shared/const/cubing-methods'
import { Layers } from '@/shared/types/enums'
import type { PrivacySettings } from '@/entities/privacy/model/types'

export interface UserDocument {
  _id: string
  name: string
  username?: string
  usernameChangedAt?: number
  email: string
  emailVerified?: boolean
  image: string
  bio?: string
  pronoun?: string
  country?: string
  goal?: string
  method?: CubingMethod
  mainColors?: Layers[]
  links?: string[]
  wcaId?: string
  wcaVerifiedAt?: number
  plus?: Plus
  profileStyle?: ProfileStyle
  backup?: {
    url: string
    updatedAt: number
  }
  providers: Array<{
    provider: string
    providerId: string
  }>
  privacy?: Partial<PrivacySettings>
  createdAt: Date
  updatedAt: Date
  __v: number
}

/**
 * Shape of the user as returned by `GET /api/v1/users/[id]`. Extends the
 * persisted document with fields the endpoint joins on the fly: the keys of
 * manually-granted achievements and whether the viewer may see the stats.
 */
export interface UserProfile extends UserDocument {
  grantedAchievements?: string[]
  statsHidden?: boolean
}
