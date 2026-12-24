import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'
import { sweepOnHover } from '../lib/sweepLight'
import { styleTokens } from '../model/style-tokens'
import type { ProfileStyle } from '../model/types'
import { FinishLayer } from './FinishLayer'
import { PlateBackdrop } from './PlateBackdrop'
import styles from './hero.module.css'

interface ProfileHeroSurfaceProps {
  profileStyle: ProfileStyle | null
  seed: string
  children: ReactNode
}

export function ProfileHeroSurface({ profileStyle, seed, children }: ProfileHeroSurfaceProps) {
  if (!profileStyle) {
    return <div className="relative w-full px-4 pt-8 pb-5 md:px-6 @2xl/profile:pt-10">{children}</div>
  }

  return (
    <div
      data-style-scope=""
      data-style-play=""
      style={styleTokens(profileStyle.plastic, profileStyle.color)}
      onPointerEnter={sweepOnHover}
      className={cn(
        'surface surface-panel w-full text-foreground [--finish-fade:186px] @2xl/profile:[--finish-fade:158px] @max-5xl/profile:not-last:mb-4',
        styles.hero
      )}
    >
      <PlateBackdrop
        plate={profileStyle.plate}
        seed={seed}
        wide
        className="inset-x-px top-px h-44 [mask-image:linear-gradient(black_54%,transparent)] max-md:inset-x-0 max-md:top-0 @2xl/profile:h-41"
      />
      <FinishLayer finish={profileStyle.finish} />
      <div className="relative px-4 pt-11 pb-6 md:px-6 @2xl/profile:pt-14">{children}</div>
    </div>
  )
}
