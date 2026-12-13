'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/shared/config/i18n/navigation'
import { CookieGlyph } from '@/components/ui/glyph-icons'
import { Button } from '@/components/ui/button'
import { getStoredConsent, setAnalyticsConsent, updateGtagConsent } from '@/shared/lib/analyticsConsent'

export default function CookieConsentBanner() {
  const t = useTranslations('Cookies')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const stored = getStoredConsent()
    if (!stored) {
      setVisible(true)
      return
    }
    // Re-apply persisted consent on every page load
    updateGtagConsent(stored)
  }, [])

  function handleAccept() {
    setAnalyticsConsent('granted')
    setVisible(false)
  }

  function handleReject() {
    setAnalyticsConsent('denied')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="region"
      aria-label={t('title')}
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-50 mx-auto max-h-[45dvh] max-w-3xl overflow-y-auto rounded-[16px] border border-slate-300 bg-white text-slate-950 shadow-xl dark:border-slate-700 dark:bg-[#101d33] dark:text-white"
    >
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5 sm:px-5">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <CookieGlyph className="size-4 shrink-0 text-slate-600 dark:text-slate-300" />
            {t('title')}
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t('description')}{' '}
            <Link
              href="/privacy-policy"
              className="underline underline-offset-2 hover:text-blue-700 dark:hover:text-blue-200"
            >
              {t('privacy-policy')}
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap justify-end gap-2 sm:ml-auto">
          <Button
            variant="ghost"
            className="rounded-full border border-slate-400/50 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-white"
            onClick={handleReject}
          >
            {t('decline')}
          </Button>
          <Button
            variant="secondary"
            className="rounded-full bg-[#1954cd] text-white hover:bg-blue-800"
            onClick={handleAccept}
          >
            {t('accept')}
          </Button>
        </div>
      </div>
    </div>
  )
}
