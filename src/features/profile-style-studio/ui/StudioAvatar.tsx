import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { FramedAvatar } from '@/entities/profile-style/ui/FramedAvatar'
import type { StyleFrame } from '@/entities/profile-style/model/types'
import type { StudioUser } from './panel-types'

interface StudioAvatarProps {
  user: StudioUser
  frame: StyleFrame
  className: string
}

export function StudioAvatar({ user, frame, className }: StudioAvatarProps) {
  return (
    <FramedAvatar frame={frame} seed={user._id}>
      <Avatar className={className}>
        <AvatarImage className="object-cover" src={user.image} alt="" />
        <AvatarFallback className="text-xs font-bold">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
    </FramedAvatar>
  )
}
