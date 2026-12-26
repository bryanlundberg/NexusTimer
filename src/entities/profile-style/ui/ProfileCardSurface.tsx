import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/utils'
import { playOnHover } from '../lib/playEffect'
import { styleTokens } from '../model/style-tokens'
import type { ProfileStyle } from '../model/types'
import { EffectStage } from './EffectStage'
import { FinishLayer } from './FinishLayer'
import { PlateBackdrop } from './PlateBackdrop'

interface ProfileCardSurfaceProps extends ComponentProps<'article'> {
  profileStyle: ProfileStyle | null
  seed: string
  image?: string
}

export function ProfileCardSurface({
  profileStyle,
  seed,
  image,
  className,
  children,
  ...props
}: ProfileCardSurfaceProps) {
  return (
    <article
      {...props}
      data-style-scope={profileStyle ? '' : undefined}
      style={profileStyle ? styleTokens(profileStyle.plastic, profileStyle.color) : undefined}
      onPointerEnter={profileStyle ? playOnHover(profileStyle.effect) : undefined}
      className={cn(
        'surface relative flex min-w-0 flex-col items-center px-3 pb-3 text-center text-foreground',
        profileStyle ? 'pt-8 [--finish-fade:124px]' : 'pt-6',
        className
      )}
    >
      {profileStyle ? (
        <>
          <PlateBackdrop
            plate={profileStyle.plate}
            seed={seed}
            className="inset-x-px top-px h-36 [mask-image:linear-gradient(black_46%,transparent_86%)]"
          />
          <FinishLayer finish={profileStyle.finish} />
          <EffectStage />
        </>
      ) : (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-px top-px h-28 overflow-hidden [mask-image:linear-gradient(black,transparent)]"
        >
          <img src={image} alt="" loading="lazy" className="size-full scale-150 object-cover opacity-45 blur-2xl" />
        </div>
      )}
      {children}
    </article>
  )
}
