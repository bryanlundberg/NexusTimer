'use client'

import { ChevronRightGlyph } from '@/components/ui/glyph-icons'
import { AchievementItem } from '@/entities/achievement/ui/achievement-item'
import { UserBadgesResult } from '@/entities/achievement/model/useUserBadges'
import { pickShowcaseBadges } from '@/entities/achievement/model/showcase-badges'
import { usePeopleTab } from '@/features/people-tab/model/usePeopleTab'
import { scrollEdgesMask, useScrollEdges } from '@/shared/model/use-scroll-edges'
import { PeopleTabs } from '@/widgets/people/model/types'
import { useTranslations } from 'next-intl'

interface Props {
  badges: UserBadgesResult
}

const MAX_VISIBLE = 12

export function ProfileBadgesStrip({ badges }: Props) {
  const t = useTranslations('Index.PeoplePage.badges')
  const { set } = usePeopleTab()
  const [scrollerRef, edges] = useScrollEdges<HTMLDivElement>()
  const mask = scrollEdgesMask(edges)
  const showcase = pickShowcaseBadges(badges.unlockedFamilies, MAX_VISIBLE)

  if (showcase.length === 0) return null

  return (
    <section className="flex w-full flex-col gap-1 pt-4">
      <button
        type="button"
        onClick={() => set(PeopleTabs.ACHIEVEMENTS)}
        aria-label={`${t('title')}: ${t('view-all')}`}
        className="mx-4 flex min-h-10 cursor-pointer items-center gap-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/60 active:opacity-70 md:mx-6"
      >
        <span className="text-base font-semibold">{t('title')}</span>
        <span className="text-[13px] text-muted-foreground tabular-nums">
          {badges.unlockedFamilies.length}/{badges.unlockedFamilies.length + badges.lockedFamilies.length}
        </span>
        <ChevronRightGlyph aria-hidden className="ml-auto size-4 text-muted-foreground" />
      </button>

      <div
        ref={scrollerRef}
        style={{ maskImage: mask, WebkitMaskImage: mask }}
        className="scroll-fade-x flex gap-2.5 overflow-x-auto overscroll-x-contain px-4 py-1.5 [scrollbar-width:none] md:px-6 [&::-webkit-scrollbar]:hidden"
      >
        {showcase.map((family) => (
          <button
            key={family.id}
            type="button"
            onClick={() => set(PeopleTabs.ACHIEVEMENTS)}
            data-medal-scope=""
            className="shrink-0 cursor-pointer outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
          >
            <AchievementItem family={family} className="w-16" />
          </button>
        ))}
      </div>
    </section>
  )
}
