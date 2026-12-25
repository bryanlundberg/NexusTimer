import { useTranslations } from 'next-intl'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { pillInverse } from '@/widgets/landing/lib/pill'
import { heading } from '../lib/heading'
import type { PartsProps } from './parts-types'
import { PartsTray } from './PartsTray'

export function PricingClosing({ profileStyle }: PartsProps) {
  const t = useTranslations('PricingPage')

  return (
    <PartsTray
      profileStyle={profileStyle}
      className="flex flex-col gap-6 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between md:py-12 lg:px-12"
    >
      <h2 className={cn(heading, 'text-3xl leading-tight tracking-[-0.03em] md:text-4xl')}>{t('closing')}</h2>
      <Link href="/account/style" className={cn(pillInverse, 'max-md:w-full')}>
        {t('cta')}
      </Link>
    </PartsTray>
  )
}
