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
      onClick={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect()
        switchTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark', {
          x: bounds.left + bounds.width / 2,
          y: bounds.top + bounds.height / 2
        })
      }}
    >
      <span className="sr-only">{t('theme')} </span>
      <span className="dark:hidden">
        <span className="sr-only">{t('dark')}</span>
        <svg
          aria-hidden
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        >
          <path d="M20.8 13.25A9 9 0 0 1 10.75 3.2a9 9 0 1 0 10.05 10.05Z" />
        </svg>
      </span>
      <span className="hidden dark:block">
        <span className="sr-only">{t('light')}</span>
        <svg
          aria-hidden
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </svg>
      </span>
    </button>
  )
}
