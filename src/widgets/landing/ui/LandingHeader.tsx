'use client'

import { useContext, useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { pillSmall, pillSolid } from '../lib/pill'
import { headerRow } from '../lib/rails'
import { LandingScrollContext } from '../model/landingScroll'
import BrandLink from './BrandLink'
import LandingLanguageSelect from './LandingLanguageSelect'
import LandingThemeToggle from './LandingThemeToggle'

const NAV = [
  { href: '/app', page: 'timer', wide: false },
  { href: '/leaderboards', page: 'leaderboards', wide: false },
  { href: '/people', page: 'community', wide: true },
  { href: '/algorithms/trainer', page: 'trainer', wide: true }
] as const

export default function LandingHeader() {
  const t = useTranslations('LandingPage')
  const tPages = useTranslations('Metadata.pages')
  const container = useContext(LandingScrollContext)
  const [compact, setCompact] = useState(false)

  useEffect(() => {
    const scroller = container.current
    if (!scroller) return

    const update = () => setCompact(scroller.scrollTop > 72)
    update()
    scroller.addEventListener('scroll', update, { passive: true })
    return () => scroller.removeEventListener('scroll', update)
  }, [container])

  return (
    <header data-compact={compact} className="lp-header sticky top-0 z-50">
      <div className={headerRow}>
        <div className="lp-header-group flex items-center justify-self-start p-0.5">
          <BrandLink />
          <span aria-hidden className="mx-1 h-4 w-px bg-border" />
          <LandingLanguageSelect label={t('footer.language')} compact />
          <LandingThemeToggle />
        </div>
        <nav className="hidden min-w-0 items-center justify-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'rounded-full px-3 py-2 text-center text-sm font-medium leading-tight text-muted-foreground transition-colors hover:bg-foreground/8 hover:text-foreground',
                item.wide && 'hidden xl:block'
              )}
            >
              {tPages(`${item.page}.title`)}
            </Link>
          ))}
        </nav>
        <div className="lp-header-group flex min-w-0 items-center justify-self-end p-0.5">
          <Link href="/app" className={cn(pillSolid, pillSmall, '[overflow-wrap:anywhere] max-sm:px-3')}>
            {t('header.start-short')}
          </Link>
        </div>
      </div>
    </header>
  )
}
