import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { useBackups } from '@/entities/backup/model/useBackups'
import { fetchCurrentBackup, forcePull } from '@/shared/model/backup/pullIfBehind'
import { useSyncBackup } from '@/shared/model/backup/useSyncBackup'
import { waitForStoredBackup } from '@/shared/model/backup/waitForStoredBackup'
import { useSession } from '@/shared/model/useSession'

export function useCloudBackup() {
  const t = useTranslations('Index.SettingsPage')
  const { data: session } = useSession()
  const userId = session?.user?.id
  const { mutate } = useBackups()
  const { handleUploadBackup, isUploading, uploadProgress } = useSyncBackup()
  const [isConfirming, setIsConfirming] = useState(false)
  const [isRestoring, setIsRestoring] = useState(false)

  const backUp = async () => {
    if (!userId || !(await handleUploadBackup({ quiet: true }))) return

    setIsConfirming(true)
    try {
      if (!(await waitForStoredBackup(userId))) toast.error(t('backup-upload-error'))
      await mutate()
    } catch (error) {
      console.error(error)
    } finally {
      setIsConfirming(false)
    }
  }

  const restore = async () => {
    if (!userId) return

    setIsRestoring(true)
    try {
      const current = await fetchCurrentBackup()
      if (!current) {
        toast.error(t('backup-not-found'))
        return
      }
      const result = await forcePull(userId, current)
      if (result.status === 'merged') toast.success(t('load-data-toast'))
      else toast.error(t('backup-download-error'))
    } catch (error) {
      console.error(error)
      toast.error(t('backup-download-error'))
    } finally {
      setIsRestoring(false)
    }
  }

  return { backUp, restore, isBackingUp: isUploading || isConfirming, isRestoring, uploadProgress }
}
