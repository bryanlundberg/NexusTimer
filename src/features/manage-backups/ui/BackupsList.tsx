'use client'
import { useTranslations } from 'next-intl'
import { Skeleton } from '@/components/ui/skeleton'
import { useBackups } from '@/entities/backup/model/useBackups'
import { MenuSection } from '@/features/settings/ui/MenuSection'
import LoadError from '@/shared/ui/load-error/LoadError'
import { useDeleteBackup } from '../model/useDeleteBackup'
import { useApplyBackup } from '../model/useApplyBackup'
import { BackupRow } from './BackupRow'

const BACKUPS_KEPT = 10

export default function BackupsList() {
  const t = useTranslations('Index')
  const { backups, isLoading, isError, mutate } = useBackups()
  const { deleteBackup, deletingId } = useDeleteBackup()
  const { applyBackup, applyingId } = useApplyBackup()

  return (
    <MenuSection
      id="backup-history"
      title={t('SettingsPage.backup-history')}
      footer={t('SettingsPage.backup-history-kept', { count: BACKUPS_KEPT })}
      aria-busy={isLoading}
    >
      {isLoading ? (
        [0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-1.5 px-4 py-3.5">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-3 w-28" />
          </div>
        ))
      ) : isError ? (
        <LoadError onRetry={() => mutate()} />
      ) : backups.length === 0 ? (
        <p className="px-4 py-5 text-base">{t('SettingsPage.no-backups')}</p>
      ) : (
        backups.map((backup) => (
          <BackupRow
            key={backup.id}
            backup={backup}
            isWorking={deletingId === backup.id || applyingId === backup.id}
            disabled={!!deletingId || !!applyingId}
            onDelete={() => deleteBackup(backup.id)}
            onApply={() => applyBackup(backup)}
          />
        ))
      )}
    </MenuSection>
  )
}
