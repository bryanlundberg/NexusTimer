'use client'

import { usePathname } from '@/shared/config/i18n/navigation'
import { useMemo } from 'react'
import { isPathActive } from './platform-routes'

export function usePlatformRouteMatch() {
  const pathname = usePathname() ?? ''

  return useMemo(
    () => ({
      pathname,
      isActive: (url: string) => isPathActive(pathname, url)
    }),
    [pathname]
  )
}
