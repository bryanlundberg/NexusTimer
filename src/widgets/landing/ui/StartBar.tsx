'use client'

import { useTranslations } from 'next-intl'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { pillSolid } from '../lib/pill'

export default function StartBar({ visible }: { visible: boolean }) {
  const t = useTranslations('LandingPage.hero')

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] md:hidden">
      <Link
        href="/app"
        tabIndex={visible ? undefined : -1}
        aria-hidden={!visible}
        className={cn(
          pillSolid,
          'h-13 w-full text-base shadow-[0_8px_30px_oklch(0_0_0/55%)] transition-[opacity,translate,scale] duration-300 active:scale-[0.98]',
          visible ? 'pointer-events-auto translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
        )}
      >
        {t('cta-primary')}
      </Link>
    </div>
  )
}
