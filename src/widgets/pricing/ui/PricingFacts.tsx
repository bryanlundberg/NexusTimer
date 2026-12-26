import { getTranslations } from 'next-intl/server'
import { Link } from '@/shared/config/i18n/navigation'
import { PLUS_PRICE } from '@/shared/config/plus'
import { cn } from '@/shared/lib/utils'
import { heading } from '../lib/heading'

const FACTS = ['payment', 'seller', 'keep'] as const

export async function PricingFacts() {
  const t = await getTranslations('PricingPage')
  const values = { price: PLUS_PRICE }

  return (
    <section>
      <div className="grid gap-5 md:grid-cols-2 md:gap-x-12">
        <h2 className={cn(heading, 'text-4xl leading-[1.08] tracking-[-0.035em] md:text-5xl')}>{t('free.title')}</h2>
        <p className="text-lg leading-relaxed text-pretty text-muted-foreground">{t('free.text')}</p>
      </div>
      <dl className="mt-10 grid gap-x-12 md:mt-14 lg:grid-cols-3">
        {FACTS.map((fact) => (
          <div key={fact} className="border-t border-border py-6 md:grid md:grid-cols-2 md:gap-x-12 md:py-7 lg:block">
            <dt className="text-xl font-medium tracking-[-0.01em]">{t(`facts.${fact}.title`, values)}</dt>
            <dd className="mt-2 text-base leading-relaxed text-pretty text-muted-foreground md:mt-0 lg:mt-3">
              {t.rich(`facts.${fact}.text`, {
                ...values,
                policy: (chunks) => (
                  <Link href="/refund-policy" className="text-foreground underline underline-offset-4">
                    {chunks}
                  </Link>
                )
              })}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
