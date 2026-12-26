'use client'

import type { ReactNode } from 'react'
import { useProfileStyle } from '@/entities/profile-style/model/useProfileStyle'
import { ProfileCover } from '@/entities/profile-style/ui/ProfileCover'
import { StyleAppTheme } from '@/entities/profile-style/ui/StyleAppTheme'
import type { UserDocument } from '@/entities/user/model/user'
import { cn } from '@/shared/lib/utils'
import styles from './profile-scene.module.css'

interface ProfileSceneProps {
  user: UserDocument
  header: ReactNode
  children: ReactNode
}

export function ProfileScene({ user, header, children }: ProfileSceneProps) {
  const style = useProfileStyle(user)?.style ?? null

  return (
    <div data-plastic={style?.plastic} className={cn(style && styles.scene)}>
      {style && <StyleAppTheme profileStyle={style} />}
      <div className={cn('contents', style && styles.header)}>{header}</div>
      <div className={cn(style && '@container/scene relative overflow-x-clip')}>
        {style && <ProfileCover profileStyle={style} seed={user._id} className={cn('-z-10', styles.cover)} />}
        {children}
      </div>
    </div>
  )
}
