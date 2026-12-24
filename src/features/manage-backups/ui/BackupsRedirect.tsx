'use client'

import { useEffect } from 'react'
import { useRouter } from '@/shared/config/i18n/navigation'
import { BACKUPS_PATH } from '../model/backupsPath'

export function BackupsRedirect() {
  const router = useRouter()

  useEffect(() => {
    router.replace(BACKUPS_PATH)
  }, [router])

  return null
}
