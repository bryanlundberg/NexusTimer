import type { ReactNode } from 'react'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import type { ProfileStyle } from '@/entities/profile-style/model/types'
import { cn } from '@/shared/lib/utils'

interface PartsTrayProps {
  profileStyle: ProfileStyle
  className?: string
  children: ReactNode
}

export function PartsTray({ profileStyle, className, children }: PartsTrayProps) {
  return (
    <div
      style={styleTokens(profileStyle.plastic, profileStyle.color)}
      className={cn(
        'min-w-0 bg-card text-foreground [clip-path:polygon(0_0,100%_0,100%_calc(100%-16px),calc(100%-16px)_100%,0_100%)]',
        className
      )}
    >
      {children}
    </div>
  )
}
