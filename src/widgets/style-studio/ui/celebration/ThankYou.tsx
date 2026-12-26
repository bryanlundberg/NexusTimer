import { useEffect, useRef } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { replayEffect } from '@/entities/profile-style/lib/playEffect'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import { ProfileCover } from '@/entities/profile-style/ui/ProfileCover'
import type { UserDocument } from '@/entities/user/model/user'
import { cn } from '@/shared/lib/utils'
import { burstStickers } from '../../lib/burstStickers'
import { CardPreview } from '../CardPreview'
import styles from './celebration.module.css'

const EFFECT_DELAY_MS = 1100

interface ThankYouProps {
  user: UserDocument
  styled: StyledProfile
  onClose: () => void
}

export function ThankYou({ user, styled, onClose }: ThankYouProps) {
  const t = useTranslations('Index')
  const stage = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const { effect } = styled.style

  useEffect(() => {
    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (isStill || !stage.current) return
    const clear = burstStickers(stage.current)
    const timer = window.setTimeout(
      () => replayEffect(card.current?.querySelector('article') ?? null, effect),
      EFFECT_DELAY_MS
    )
    return () => {
      window.clearTimeout(timer)
      clear()
    }
  }, [effect])

  return (
    <>
      <div className={cn('absolute inset-0', styles.flood)}>
        <ProfileCover
          profileStyle={styled.style}
          seed={user._id}
          className="h-full [--cover-end:66%] [--cover-solid:18%]"
        />
      </div>
      <span aria-hidden className={styles.ring} />

      <div className="absolute inset-0 overflow-y-auto">
        <div className="mx-auto flex min-h-full w-full max-w-lg flex-col items-center justify-center gap-7 px-6 pt-16 pb-[max(2rem,env(safe-area-inset-bottom))] text-center">
          <div className={styles.stage}>
            <div ref={card} className={styles.card}>
              <CardPreview user={user} styled={styled} />
            </div>
          </div>
          <div className={cn('flex flex-col gap-3', styles.words)}>
            <DialogPrimitive.Title className="font-display text-3xl leading-tight font-semibold text-balance sm:text-4xl">
              {t('Plus.thanks')}
            </DialogPrimitive.Title>
            <p className="text-base text-pretty text-muted-foreground">{t('Plus.thanks-description')}</p>
          </div>
          <Button size="xl" autoFocus onClick={onClose} className={cn('w-full max-w-xs text-base', styles.action)}>
            {t('PeoplePage.user-card.view-profile')}
          </Button>
        </div>
      </div>
      <div ref={stage} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden" />
    </>
  )
}
