'use client'

import { useMemo } from 'react'
import { usePathname } from '@/shared/config/i18n/navigation'
import { useSidebarNav } from '@/widgets/sidebar/model/useSidebarNav'
import { PLATFORM_ROUTES, isPathActive } from '@/widgets/mobile-bottom-nav/model/platform-routes'

const SETTINGS_URL = '/options'

export function useMoreNavItems() {
  const pathname = usePathname() ?? ''
  const sections = useSidebarNav()

  return useMemo(() => {
    const items = sections
      .flatMap((section) => section.items)
      .filter((item) => !PLATFORM_ROUTES.some(({ url }) => url === item.url))
      .toSorted((a, b) => Number(a.url === SETTINGS_URL) - Number(b.url === SETTINGS_URL))

    const activeUrl = items
      .filter((item) => isPathActive(pathname, item.url))
      .reduce<string | null>((longest, { url }) => (url.length > (longest?.length ?? 0) ? url : longest), null)

    return { items, activeUrl, hasBadge: items.some((item) => item.badge && !item.external) }
  }, [sections, pathname])
}
