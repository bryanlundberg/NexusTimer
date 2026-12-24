'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { ProfileStylePreview } from '@/entities/profile-style/model/profileStylePreview'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import type { UserDocument } from '@/entities/user/model/user'
import Segmented from '@/shared/ui/segmented/Segmented'
import { ProfileHeroBanner } from '@/widgets/people/ui/profile-hero-banner'
import { CardPreview } from './CardPreview'
import { RankingPreview } from './RankingPreview'

const VIEWS = ['card', 'profile', 'ranking'] as const
type PreviewView = (typeof VIEWS)[number]

interface StylePreviewProps {
  user: UserDocument
  styled: StyledProfile
  layoutId: string
}

export function StylePreview({ user, styled, layoutId }: StylePreviewProps) {
  const t = useTranslations('Index.ProfileStyle')
  const [view, setView] = useState<PreviewView>('card')

  return (
    <ProfileStylePreview.Provider value={{ userId: user._id, styled }}>
      <div className="flex flex-col items-center gap-4">
        <Segmented
          value={view}
          onChange={setView}
          layoutId={layoutId}
          aria-label={t('preview')}
          options={VIEWS.map((value) => ({ value, label: t(`views.${value}`) }))}
        />
        <div className="flex min-h-80 w-full flex-col justify-center">
          {view === 'card' && <CardPreview user={user} styled={styled} />}
          {view === 'profile' && (
            <div className="@container/profile w-full">
              <ProfileHeroBanner user={user} />
            </div>
          )}
          {view === 'ranking' && <RankingPreview user={user} />}
        </div>
      </div>
    </ProfileStylePreview.Provider>
  )
}
