import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import {
  importNexusTimerData,
  normalizeOldData,
  preventDuplicateDeleteStatus
} from '@/features/manage-backup/lib/importDataFromFile'
import { restoreBackupCubes } from '@/features/manage-backups/lib/restoreBackupCubes'
import { cubesDB } from '@/entities/cube/api/indexdb'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { useSyncBackup } from '@/shared/model/backup/useSyncBackup'
import { countLiveSolves } from '@/shared/model/backup/applyRemoteBackup'
import { waitForStoredBackup } from '@/shared/model/backup/waitForStoredBackup'
import { useSession } from '@/shared/model/useSession'
import useAlert from '@/shared/model/useAlert'
import { useBackups } from '@/entities/backup/model/useBackups'
import { BackupFile } from '@/entities/backup/model/types'

export function useApplyBackup() {
  const t = useTranslations('Index')
  const alert = useAlert()
  const { data: session } = useSession()
  const { mutate } = useBackups()
  const { handleUploadBackup } = useSyncBackup()
  const setCubes = useTimerStore((state) => state.setCubes)
  const setSelectedCube = useTimerStore((state) => state.setSelectedCube)
  const [applyingId, setApplyingId] = useState<string | null>(null)

  const saveCurrentData = async () => {
    const userId = session?.user?.id
    if (!userId) return false
    if (countLiveSolves(await cubesDB.getAllDatabase()) === 0) return true
    return (await handleUploadBackup()) && (await waitForStoredBackup(userId))
  }

  const applyBackup = async (backup: BackupFile) => {
    const confirmed = await alert({
      title: t('SettingsPage.backup-apply-title'),
      subtitle: `${t('SettingsPage.backup-apply-subtitle')} ${t('SettingsPage.backup-apply-safety')}`,
      confirmText: t('SettingsPage.backup-apply-confirm'),
      cancelText: t('Inputs.cancel')
    })
    if (!confirmed) return

    setApplyingId(backup.id)
    try {
      const res = await fetch(backup.url)
      if (!res.ok) throw new Error(`Fetch failed with status ${res.status}`)

      const data = await res.text()
      const cubes = preventDuplicateDeleteStatus(normalizeOldData(importNexusTimerData(data)))

      if (!(await saveCurrentData())) {
        toast.error(t('SettingsPage.backup-apply-unsaved'))
        return
      }

      const restored = restoreBackupCubes(cubes, await cubesDB.getAllDatabase(), Date.now())

      setCubes(await cubesDB.replaceAll(restored))
      setSelectedCube(null)

      toast.success(t('SettingsPage.backup-applied'))
      if (session?.user?.id && (await handleUploadBackup())) await waitForStoredBackup(session.user.id)
      await mutate()
    } catch (error) {
      console.error(error)
      toast.error(t('SettingsPage.backup-apply-error'))
    } finally {
      setApplyingId(null)
    }
  }

  return { applyBackup, applyingId }
}
