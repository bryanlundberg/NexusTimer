'use client'

import { useLocale, useTranslations } from 'next-intl'
import { ArchiveRestoreGlyph, EllipsisVerticalGlyph, SpinnerGlyph, TrashGlyph } from '@/components/ui/glyph-icons'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { BackupFile } from '@/entities/backup/model/types'
import dayjs from '@/shared/lib/dayjs'
import { formatBytes } from '@/shared/lib/format-bytes'

interface BackupRowProps {
  backup: BackupFile
  isWorking: boolean
  disabled: boolean
  onDelete: () => void
  onApply: () => void
}

export function BackupRow({ backup, isWorking, disabled, onDelete, onApply }: BackupRowProps) {
  const t = useTranslations('Index')
  const locale = useLocale()
  const created = dayjs(backup.createdAt).locale(locale)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          disabled={disabled}
          aria-busy={isWorking}
          className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left transition-colors [-webkit-tap-highlight-color:transparent] hover:bg-muted/30 active:bg-muted/50 disabled:pointer-events-none data-[state=open]:bg-muted/40"
        >
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-base leading-snug">{created.format('LLL')}</span>
            <span className="text-[13px] leading-snug text-muted-foreground">
              {backup.isCurrent && (
                <span className="font-medium text-foreground">{t('SettingsPage.backup-current')} · </span>
              )}
              {created.fromNow()} · {formatBytes(backup.size)}
            </span>
          </span>
          {isWorking ? (
            <SpinnerGlyph className="size-5 shrink-0 animate-spin" />
          ) : (
            <EllipsisVerticalGlyph className="size-5 shrink-0 text-muted-foreground" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onApply} className="pointer-coarse:min-h-11">
          <ArchiveRestoreGlyph className="size-4" />
          {t('SettingsPage.backup-apply')}
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={onDelete} className="pointer-coarse:min-h-11">
          <TrashGlyph className="size-4" />
          {t('Inputs.delete')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
