import type { CSSProperties } from 'react'
import { appTheme } from '@/entities/profile-style/model/app-theme'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import { ProfileCover } from '@/entities/profile-style/ui/ProfileCover'
import { StyleEdge } from '@/entities/profile-style/ui/StyleEdge'
import type { UserDocument } from '@/entities/user/model/user'
import { ProfileHeroBanner } from '@/widgets/people/ui/profile-hero-banner'
import { PreviewNavBar } from './PreviewNavBar'

interface ProfilePreviewProps {
  user: UserDocument
  styled: StyledProfile
}

export function ProfilePreview({ user, styled }: ProfilePreviewProps) {
  const { mode, tokens } = appTheme(styled.style)

  return (
    <div
      style={{ ...tokens, colorScheme: mode } as CSSProperties}
      className="@container/profile relative isolate flex h-104 w-full flex-col overflow-hidden border bg-background bg-(image:--backdrop) text-foreground"
    >
      <ProfileCover profileStyle={styled.style} seed={user._id} className="-z-10 h-44 [--finish-fade:172px]" />
      <div className="min-h-0 flex-1 overflow-hidden">
        <ProfileHeroBanner user={user} />
      </div>
      <PreviewNavBar />
      {styled.style.finish === 'led' && <StyleEdge className="absolute z-20" />}
    </div>
  )
}
