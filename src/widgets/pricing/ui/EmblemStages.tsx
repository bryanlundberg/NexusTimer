import { useTranslations } from 'next-intl'
import { EMBLEM_TIERS } from '@/entities/profile-style/model/emblem-tiers'
import { EmblemGem } from '@/entities/profile-style/ui/EmblemGem'
import { cn } from '@/shared/lib/utils'
import { heading } from '../lib/heading'
import type { PartsProps } from './parts-types'
import { PartsTray } from './PartsTray'

export function EmblemStages({ profileStyle }: PartsProps) {
  const t = useTranslations('Index.ProfileStyle')
  const tPricing = useTranslations('PricingPage')
  const shape = profileStyle.emblem === 'none' ? 'cube' : profileStyle.emblem

  return (
    <section>
      <h2 className={cn(heading, 'text-4xl tracking-[-0.035em] md:text-6xl')}>{t('emblem-growth')}</h2>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground md:text-lg">
        {tPricing('emblem-note')}
      </p>
      <PartsTray profileStyle={profileStyle} className="mt-8 md:mt-10">
        <ol className="grid grid-cols-3 gap-y-8 px-2 py-8 sm:grid-cols-6 md:py-10">
          {EMBLEM_TIERS.map((tier) => (
            <li key={tier.level} className="flex min-w-0 flex-col items-center gap-3 text-center">
              <EmblemGem shape={shape} level={tier.level} className="size-16 lg:size-20" />
              <span className="flex flex-col">
                <span className="text-lg font-medium">{tier.label}</span>
                <span className="text-[15px] text-muted-foreground">{t('months', { count: tier.months })}</span>
              </span>
            </li>
          ))}
        </ol>
      </PartsTray>
    </section>
  )
}
