'use client'

import { useLocale, useTranslations } from 'next-intl'
import { ExternalGlyph } from '@/components/ui/glyph-icons'
import { wcaAnalysisUrl } from '../lib/wcaAnalysis'
import NewBadge from './NewBadge'

export default function AnnouncementBar() {
  const t = useTranslations('LandingPage.announcement')
  const locale = useLocale()

  return (
    <aside className="h-[var(--lp-notice)] border-b border-border bg-card">
      <a
        href={wcaAnalysisUrl(locale)}
        target="_blank"
        rel="noreferrer"
        className="group flex h-full items-center gap-3 px-4 text-sm outline-none transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:bg-foreground/8 md:justify-center"
      >
        <NewBadge label={t('new')} />
        <span className="line-clamp-2 leading-snug text-foreground/85">
          <span className="font-semibold text-foreground">WCA Analysis</span>
          <span aria-hidden className="max-md:hidden">
            {' '}
            ·{' '}
          </span>
          <span className="max-md:block">{t('text')}</span>
        </span>
        <ExternalGlyph
          className="size-4 shrink-0 text-foreground/80 group-hover:text-foreground max-md:ml-auto"
          aria-hidden
        />
      </a>
    </aside>
  )
}
