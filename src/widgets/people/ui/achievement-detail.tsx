import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { CheckGlyph, LockGlyph } from '@/components/ui/glyph-icons'
import { formatRarity } from '@/entities/achievement/lib/format-rarity'
import type { BadgeFamily } from '@/entities/achievement/model/useUserBadges'
import { AchievementMedal } from '@/entities/achievement/ui/AchievementMedal'
import { AchievementLadder } from './achievement-ladder'
import { AchievementNextLevel } from './achievement-next-level'

interface AchievementDetailProps {
  family: BadgeFamily
  rarity: Record<string, number> | null
}

export function AchievementDetail({ family, rarity }: AchievementDetailProps) {
  const t = useTranslations('Index.PeoplePage.badges')
  const locale = useLocale()
  const { id, type, maxLevel, progress, tiers } = family
  const [level, setLevel] = useState(Math.max(family.level, 1))
  const tier = tiers[level - 1]
  const pct = rarity?.[tier.id]
  const StateGlyph = tier.unlocked ? CheckGlyph : LockGlyph

  return (
    <>
      <div className="flex flex-col items-center px-3 text-center">
        <AchievementMedal
          key={tier.id}
          id={id}
          type={type}
          color={tier.color}
          level={level}
          maxLevel={maxLevel}
          progress={level === family.level ? progress?.ratio : 0}
          showcase
          className={tier.unlocked ? 'w-40' : 'w-40 opacity-45'}
        />
        <DialogTitle className="mt-6 text-2xl leading-tight text-balance">{tier.title}</DialogTitle>
        <DialogDescription className="mt-1.5 text-[15px] leading-snug text-balance">
          {tier.description}
        </DialogDescription>
        <p className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[15px] tabular-nums">
          <span className="flex items-center gap-1.5 font-medium">
            <StateGlyph aria-hidden className="size-4" />
            {tier.unlocked ? t('earned') : t('not-earned')}
          </span>
          {pct !== undefined && (
            <span className="text-muted-foreground">{t('rarity', { pct: formatRarity(pct, locale) })}</span>
          )}
        </p>
      </div>

      {maxLevel > 1 && <AchievementLadder family={family} selected={level} onSelect={setLevel} />}
      {progress && <AchievementNextLevel level={family.level + 1} progress={progress} />}
    </>
  )
}
