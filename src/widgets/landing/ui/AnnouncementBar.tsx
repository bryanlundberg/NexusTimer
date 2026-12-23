'use client'

import { useLocale, useTranslations } from 'next-intl'
import { CloseGlyph } from '@/components/ui/glyph-icons'
import { useNoticeDismissed } from '../model/useNoticeDismissed'
import { wcaAnalysisUrl } from '../lib/wcaAnalysis'
import NewBadge from './NewBadge'

const STORAGE_KEY = 'nexustimer_notice_wca_analysis'

export default function AnnouncementBar() {
  const t = useTranslations('LandingPage.announcement')
  const locale = useLocale()
  const { dismissed, dismiss } = useNoticeDismissed(STORAGE_KEY)

  if (dismissed) return null

  return (
    <aside
      data-announcement
      className="flex h-[var(--lp-notice)] items-center border-b border-border bg-card pl-4 pr-1 md:pl-14"
    >
      <a
        href={wcaAnalysisUrl(locale)}
        target="_blank"
        rel="noreferrer"
        className="flex h-full min-w-0 flex-1 items-center gap-3 rounded-[8px] text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:opacity-70 md:justify-center"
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
      </a>
      <button
        type="button"
        onClick={dismiss}
        aria-label={t('close')}
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-foreground/80 outline-none transition-colors hover:bg-foreground/8 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:bg-foreground/12"
      >
        <CloseGlyph className="size-4" aria-hidden />
      </button>
    </aside>
  )
}
