'use client'

import { cn } from '@/shared/lib/utils'
import type { UserProfile } from '@/entities/user/model/user'
import type { RelationshipStatus } from '@/entities/friendship/model/types'
import { MessageLink } from '@/features/chat/ui/MessageLink'
import { FriendButton } from '@/features/friends/ui/FriendButton'
import { CompareUserButton } from '@/widgets/people/ui/compare-user-button'
import { EditProfileButton } from '@/widgets/people/ui/edit-profile-button'

interface Props {
  user: UserProfile
  isCurrentUser: boolean
  canCompare: boolean
  status?: RelationshipStatus
  canRequest?: boolean
  className?: string
}

const ACTION =
  'h-11 min-w-0 flex-1 gap-2 px-3 pointer-coarse:h-12 [&>span]:truncate @2xl/profile:px-4 @2xl/profile:flex-none'

export function ProfileActions({ user, isCurrentUser, canCompare, status, canRequest, className }: Props) {
  const isFriend = status === 'friends'

  return (
    <div className={cn('flex w-full max-w-md items-center gap-2 @2xl/profile:max-w-none', className)}>
      {isCurrentUser && <EditProfileButton className={ACTION} />}
      {isFriend && <MessageLink userId={user._id} showLabel className={ACTION} />}
      {status && status !== 'pending_in' && (
        <FriendButton userId={user._id} name={user.name} status={status} canRequest={canRequest} className={ACTION} />
      )}
      {canCompare && <CompareUserButton user={user} iconOnly={isFriend} className={cn(!isFriend && ACTION)} />}
    </div>
  )
}
