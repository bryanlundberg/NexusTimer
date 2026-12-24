import { useTranslations } from 'next-intl'
import { EMBLEM_TIERS, emblemTierFor } from '@/entities/profile-style/model/emblem-tiers'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import type { ProfileStyle, StyleEmblem } from '@/entities/profile-style/model/types'
import { EmblemGem } from '@/entities/profile-style/ui/EmblemGem'
import { cn } from '@/shared/lib/utils'

interface EmblemTimelineProps {
  style: ProfileStyle
  shape: Exclude<StyleEmblem, 'none'>
  months: number
  onMonthsChange: (months: number) => void
}

export function EmblemTimeline({ style, shape, months, onMonthsChange }: EmblemTimelineProps) {
  const t = useTranslations('Index.ProfileStyle')
  const current = emblemTierFor(months)

  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="text-[15px] font-semibold">{t('emblem-growth')}</h2>
      <p className="max-w-prose text-sm text-muted-foreground">{t('emblem-growth-description')}</p>
      <div
        style={styleTokens(style.plastic, style.color)}
        className="grid grid-cols-3 bg-card text-foreground sm:grid-cols-6"
      >
        {EMBLEM_TIERS.map((tier) => {
          const selected = tier.level === current.level
          return (
            <button
              key={tier.level}
              type="button"
              aria-pressed={selected}
              onClick={() => onMonthsChange(tier.months)}
              className={cn(
                'flex min-w-0 cursor-pointer flex-col items-center gap-2 px-2 py-4 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-foreground/15',
                selected ? 'bg-foreground/10' : 'hover:bg-foreground/5'
              )}
            >
              <EmblemGem shape={shape} level={tier.level} className="size-11" />
              <span className="flex max-w-full flex-col items-center">
                <span className="max-w-full truncate text-sm font-semibold">{tier.label}</span>
                <span className="text-[13px] text-muted-foreground">{t('months', { count: tier.months })}</span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
