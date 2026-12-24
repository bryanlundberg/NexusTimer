'use client'

import { useLocale, useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { CloudDownGlyph, CloudUpGlyph, SpinnerGlyph } from '@/components/ui/glyph-icons'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useBackups } from '@/entities/backup/model/useBackups'
import BackupTips from '@/features/backup-tips/ui/BackupTips'
import dayjs from '@/shared/lib/dayjs'
import { countLiveSolves } from '@/shared/model/backup/applyRemoteBackup'
import { BACKUP_INTERVAL_SOLVES } from '@/shared/model/backup/useBackupSuggestion'
import { useSettingsStore } from '@/shared/model/settings/useSettingsStore'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { useCloudBackup } from '../model/useCloudBackup'

export function BackupStatus() {
  const t = useTranslations('Index.SettingsPage')
  const locale = useLocale()
  const number = new Intl.NumberFormat(locale)
  const cubes = useTimerStore((state) => state.cubes)
  const newSolves = useSettingsStore((state) => Math.max(0, Number(state.settings.sync.totalSolves) || 0))
  const { backups, isLoading, isError } = useBackups()
  const { backUp, restore, isBackingUp, isRestoring, uploadProgress } = useCloudBackup()

  const liveCubes = cubes?.filter((cube) => !cube.isDeleted)
  const solveCount = cubes ? countLiveSolves(cubes) : null
  const latest = backups[0]
  const busy = isBackingUp || isRestoring
  const restoreFirst = !!latest && solveCount === 0

  return (
    <section aria-busy={busy} className="flex flex-col gap-6 px-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-[15px] text-muted-foreground">{t('backup-latest')}</h2>
        {isLoading ? (
          <Skeleton className="h-9 w-48" />
        ) : (
          <p
            className="font-display text-3xl leading-tight font-semibold text-balance"
            title={latest && dayjs(latest.createdAt).locale(locale).format('LLL')}
          >
            {latest ? dayjs(latest.createdAt).locale(locale).fromNow() : isError ? '-' : t('no-backup-yet')}
          </p>
        )}
        {latest && <p className="text-[15px] leading-snug">{t('backup-new-solves', { count: newSolves })}</p>}
        <p className="text-[15px] leading-snug text-muted-foreground">
          {t('backup-auto', { count: BACKUP_INTERVAL_SOLVES })}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="grid gap-2 sm:grid-cols-2">
          <Button
            size="lg"
            variant={restoreFirst ? 'outline' : 'default'}
            onClick={backUp}
            disabled={busy || !cubes}
            className="h-12 gap-2 text-base"
          >
            {isBackingUp ? <SpinnerGlyph className="size-5 animate-spin" /> : <CloudUpGlyph className="size-5" />}
            {isBackingUp ? t('backup-uploading') : t('save-data-action')}
          </Button>
          <Button
            size="lg"
            variant={restoreFirst ? 'default' : 'outline'}
            onClick={restore}
            disabled={busy || (!latest && !isError)}
            className="h-12 gap-2 text-base"
          >
            {isRestoring ? <SpinnerGlyph className="size-5 animate-spin" /> : <CloudDownGlyph className="size-5" />}
            {t('backup-pull')}
          </Button>
        </div>
        {isBackingUp && <Progress value={uploadProgress || 100} />}
        <p className="text-[13px] leading-snug text-muted-foreground">{t('load-data-warning')}</p>
      </div>

      <div className="flex flex-col gap-2 border-y border-border/60 py-4">
        <p className="text-[15px] text-muted-foreground">{t('backup-device-section')}</p>
        <dl className="flex gap-8">
          {[
            { label: t('backup-cubes'), count: liveCubes?.length },
            { label: t('backup-solves'), count: solveCount }
          ].map(({ label, count }) => (
            <div key={label} className="flex items-baseline gap-2">
              <dt className="order-2 text-[15px]">{label}</dt>
              <dd className="font-display text-2xl leading-tight font-semibold tabular-nums">
                {count == null ? <Skeleton className="h-7 w-12" /> : number.format(count)}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <BackupTips />
    </section>
  )
}
