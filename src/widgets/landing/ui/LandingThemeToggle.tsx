'use client'

import { useTranslations } from 'next-intl'
import { useThemeSwitch } from '@/features/settings/model/useThemeSwitch'

export default function LandingThemeToggle() {
  const t = useTranslations('Index.Settings-menu')
  const switchTheme = useThemeSwitch()

  return (
    <button
      type="button"
      className="lp-icon-button"
      title={t('theme')}
      onClick={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect()
        switchTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark', {
          x: bounds.left + bounds.width / 2,
          y: bounds.top + bounds.height / 2
        })
      }}
    >
      <span className="sr-only">
        {t('theme')} <span className="dark:hidden">{t('dark')}</span>
        <span className="hidden dark:inline">{t('light')}</span>
      </span>
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" className="dark:rotate-180">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor" />
      </svg>
    </button>
  )
}
