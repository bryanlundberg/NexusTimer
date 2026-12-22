'use client'
import { useAppInit } from '@/shared/model/app-init/useAppInit'
import { useSettingsStore } from '@/shared/model/settings/useSettingsStore'
import { usePathname } from '@/shared/config/i18n/navigation'
import { isPrerenderedRoute } from '@/shared/lib/isPrerenderedRoute'
import useWebsiteColors from '@/shared/model/useWebsiteColors'
import { useEffect } from 'react'

export default function PreloadAppProvider({ children }: { children: React.ReactNode }) {
  const { isAppReady } = useAppInit()
  const pathname = usePathname()
  const settings = useSettingsStore((store) => store.settings)
  const { applyColorTheme } = useWebsiteColors()

  useEffect(() => {
    applyColorTheme(settings.preferences.colorTheme)
  }, [applyColorTheme, settings.preferences.colorTheme])

  return <>{isAppReady || isPrerenderedRoute(pathname) ? children : null}</>
}
