import type { ProfileStyle, StyleSlot } from '@/entities/profile-style/model/types'

export interface StudioUser {
  _id: string
  name: string
  username?: string | null
  image?: string
  country?: string
}

export interface StylePanelProps {
  user: StudioUser
  style: ProfileStyle
  onChange: <Slot extends StyleSlot>(slot: Slot, option: ProfileStyle[Slot]) => void
}
