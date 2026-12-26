import { useTranslations } from 'next-intl'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import { FinishLayer } from '@/entities/profile-style/ui/FinishLayer'
import { PlateBackdrop } from '@/entities/profile-style/ui/PlateBackdrop'
import type { StyleSet } from '@/features/profile-style-studio/model/styleSets'
import { Link } from '@/shared/config/i18n/navigation'
import { PLUS_PRICE } from '@/shared/config/plus'
import { cn } from '@/shared/lib/utils'
import { pillInverse } from '@/widgets/landing/lib/pill'
import { CardPreview } from '@/widgets/style-studio/ui/CardPreview'
import { heading } from '../lib/heading'
import { SAMPLE_MONTHS, SAMPLE_PROFILE } from '../model/sampleProfile'
import { SetPicker } from './SetPicker'

interface PricingHeroProps {
  selected: StyleSet
  onPick: (set: StyleSet, origin: Element) => void
}

export function PricingHero({ selected, onPick }: PricingHeroProps) {
  const t = useTranslations('PricingPage')
  const { style } = selected

  return (
    <section
      style={styleTokens(style.plastic, style.color)}
      className="surface surface-panel text-foreground [--surface-cut:28px]"
    >
      <PlateBackdrop
        plate={style.plate}
        seed={SAMPLE_PROFILE._id}
        wide
        className="inset-0 max-lg:top-auto max-lg:h-1/2 max-lg:[mask-image:linear-gradient(to_top,black_40%,transparent)] lg:left-1/3 lg:[mask-image:linear-gradient(to_left,black_30%,transparent_92%)]"
      />
      {style.finish === 'led' ? (
        <FinishLayer finish="led" />
      ) : (
        <div className="pointer-events-none absolute inset-0 max-lg:[mask-image:linear-gradient(to_top,black_30%,transparent_55%)] lg:[mask-image:linear-gradient(to_left,black_25%,transparent_62%)]">
          <FinishLayer finish={style.finish} />
        </div>
      )}

      <div className="relative z-10 grid gap-x-10 gap-y-10 px-5 py-9 sm:px-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:px-14 lg:py-20">
        <div className="max-w-2xl">
          <h1 className={cn(heading, 'text-[clamp(2.5rem,5.2vw,4.75rem)] leading-[1.04] tracking-[-0.04em]')}>
            {t('title', { price: PLUS_PRICE })
              .split('\n')
              .map((line) => (
                <span key={line} className="block">
                  {line}{' '}
                </span>
              ))}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty md:text-xl">{t('intro')}</p>
          <Link href="/account/style" className={cn(pillInverse, 'mt-8 max-sm:w-full')}>
            {t('cta')}
          </Link>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-pretty">{t('hint')}</p>
        </div>

        <div className="flex flex-col gap-4 drop-shadow-[0_16px_28px_rgb(0_0_0/0.4)] sm:flex-row sm:justify-center xl:[zoom:1.15]">
          <div aria-hidden className="flex">
            <CardPreview key={selected.id} user={SAMPLE_PROFILE} styled={{ style, months: SAMPLE_MONTHS }} />
          </div>
          <SetPicker selected={selected} onPick={onPick} />
        </div>
      </div>
    </section>
  )
}
