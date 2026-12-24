'use client'

import { useEffect } from 'react'
import { usePathname } from '@/shared/config/i18n/navigation'
import { rememberReturnPath } from '@/shared/lib/returnPath'

export default function ReturnPathTracker() {
  const pathname = usePathname()

  useEffect(() => {
    rememberReturnPath(pathname + window.location.search)
  }, [pathname])

  return null
}
