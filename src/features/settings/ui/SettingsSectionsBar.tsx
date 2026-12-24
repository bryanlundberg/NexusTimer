'use client'
import { useEffect, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/shared/lib/utils'
import useScrollSpy from '@/shared/model/useScrollSpy'
import { triggerHaptic } from '@/shared/model/useHaptics'
import { SETTINGS_SECTIONS, SETTINGS_SECTION_IDS } from '../lib/settingsSections'

interface SettingsSectionsBarProps {
  observeKey?: unknown
}

const scrollBehavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'

export default function SettingsSectionsBar({ observeKey }: SettingsSectionsBarProps) {
  const t = useTranslations('Index')
  const activeId = useScrollSpy(SETTINGS_SECTION_IDS, observeKey)
  const scrollerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const scroller = scrollerRef.current
    const chip = scroller?.querySelector<HTMLElement>(`[data-section="${activeId}"]`)
    if (!scroller || !chip) return
    scroller.scrollTo({
      left: chip.offsetLeft - (scroller.clientWidth - chip.offsetWidth) / 2,
      behavior: scrollBehavior()
    })
  }, [activeId])

  const scrollToSection = (id: string) => {
    triggerHaptic()
    document.getElementById(id)?.scrollIntoView({ behavior: scrollBehavior(), block: 'start' })
  }

  return (
    <nav
      aria-label={t('SettingsPage.options')}
      className="sticky top-0 z-40 border-b glass-60 backdrop-blur-md md:top-14 lg:hidden"
    >
      <div ref={scrollerRef} className="relative flex gap-1.5 overflow-x-auto px-3 py-1.5 scrollbar-hide">
        {SETTINGS_SECTIONS.map(({ id, icon: Icon, titleKey }) => {
          const isActive = activeId === id
          return (
            <button
              key={id}
              type="button"
              data-section={id}
              onClick={() => scrollToSection(id)}
              aria-current={isActive ? 'true' : undefined}
              className={cn(
                'flex h-9 shrink-0 cursor-pointer items-center gap-2 px-3 text-sm font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:bg-foreground/15 pointer-coarse:h-11',
                isActive ? 'bg-foreground/10 text-foreground' : 'text-muted-foreground'
              )}
            >
              <Icon className="size-4 shrink-0" />
              {t(titleKey)}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
