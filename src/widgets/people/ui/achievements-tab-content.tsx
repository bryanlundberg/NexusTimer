'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { byCompletion, byProgress, medalShelves } from '@/entities/achievement/model/medal-cabinet'
import { useAchievementRarity } from '@/entities/achievement/model/useAchievementRarity'
import type { BadgeFamily, UserBadgesResult } from '@/entities/achievement/model/useUserBadges'
import Segmented from '@/shared/ui/segmented/Segmented'
import { AchievementDetailDialog } from '@/widgets/people/ui/achievement-detail-dialog'
import { AchievementFamilyCard } from '@/widgets/people/ui/achievement-family-card'
import { AchievementMedalCell } from '@/widgets/people/ui/achievement-medal-cell'
import { AchievementsSummary } from '@/widgets/people/ui/achievements-summary'

interface Props {
  badges: UserBadgesResult
}

type Filter = 'unlocked' | 'locked'

export default function AchievementsTabContent({ badges }: Props) {
  const t = useTranslations('Index.PeoplePage.badges')
  const { families, unlockedFamilies, lockedFamilies } = badges
  const [filter, setFilter] = useState<Filter>(unlockedFamilies.length > 0 ? 'unlocked' : 'locked')
  const [selected, setSelected] = useState<BadgeFamily | null>(null)
  const [open, setOpen] = useState(false)
  const rarity = useAchievementRarity()

  const shelves = medalShelves(
    filter === 'unlocked' ? unlockedFamilies.toSorted(byCompletion) : lockedFamilies.toSorted(byProgress),
    families
  )

  const select = (family: BadgeFamily) => {
    setSelected(family)
    setOpen(true)
  }

  const option = (value: Filter, label: string, count: number) => ({
    value,
    label: (
      <span className="flex items-center gap-1.5">
        {label}
        <span className="tabular-nums opacity-60">{count}</span>
      </span>
    )
  })

  return (
    <div className="flex flex-col gap-6">
      <AchievementsSummary badges={badges} />

      <Segmented
        value={filter}
        onChange={setFilter}
        layoutId="achievements-filter"
        aria-label={t('title')}
        className="w-full sm:w-fit [&>button]:flex-1 [&>button]:justify-center sm:[&>button]:flex-none"
        options={[
          option('unlocked', t('filter-unlocked'), unlockedFamilies.length),
          option('locked', t('filter-locked'), lockedFamilies.length)
        ]}
      />

      {shelves.length === 0 && (
        <p className="py-8 text-center text-[15px] text-muted-foreground sm:text-sm">
          {filter === 'unlocked' ? t('empty') : t('all-unlocked')}
        </p>
      )}

      {shelves.map((shelf) => (
        <section key={shelf.kind} className="flex flex-col gap-3">
          <h3 className="flex items-baseline gap-2.5 border-b border-border/60 pb-2 text-base font-semibold">
            {t(`kinds.${shelf.kind}`)}
            <span className="text-[13px] font-normal tabular-nums text-muted-foreground">
              {t('shelf-count', { count: shelf.families.length, total: shelf.total })}
            </span>
          </h3>
          {filter === 'unlocked' ? (
            <div className="grid grid-cols-3 gap-x-1 gap-y-2 @lg/tab:grid-cols-4 @2xl/tab:grid-cols-5 @4xl/tab:grid-cols-6">
              {shelf.families.map((family) => (
                <AchievementMedalCell key={family.id} family={family} onSelect={select} />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 @xl/tab:grid-cols-2 @5xl/tab:grid-cols-3">
              {shelf.families.map((family) => (
                <AchievementFamilyCard
                  key={family.id}
                  family={family}
                  rarityPct={rarity?.[family.tiers[0].id]}
                  onSelect={select}
                />
              ))}
            </div>
          )}
        </section>
      ))}

      <AchievementDetailDialog family={selected} rarity={rarity} open={open} onOpenChange={setOpen} />
    </div>
  )
}
