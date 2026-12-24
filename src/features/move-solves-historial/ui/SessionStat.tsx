import { useTranslations } from 'next-intl'
import { TrophyGlyph } from '@/components/ui/glyph-icons'
import formatTime from '@/shared/lib/formatTime'
import { cn } from '@/shared/lib/utils'

interface SessionStatProps {
  label: string
  value: string
  history?: number | null
  isRecord?: boolean
}

export default function SessionStat({ label, value, history = null, isRecord = false }: SessionStatProps) {
  const t = useTranslations('Index')

  return (
    <div className={cn('flex min-w-0 flex-col gap-0.5 px-3 py-2.5', isRecord ? 'bg-record/10' : 'bg-foreground/5')}>
      <span className="flex items-center justify-between gap-2 text-[13px] text-muted-foreground">
        <span className="truncate">{label}</span>
        {isRecord && (
          <TrophyGlyph aria-label={t('Settings-menu.newPersonalBest')} className="size-4 shrink-0 text-record" />
        )}
      </span>
      <span
        className={cn(
          'truncate font-display text-2xl leading-tight font-semibold tabular-nums',
          value === '--' ? 'text-muted-foreground/60' : isRecord ? 'text-record' : 'text-foreground'
        )}
      >
        {value}
      </span>
      {history !== null && (
        <span className="truncate text-xs text-muted-foreground tabular-nums">
          {t('SolvesPage.historial')} <span className="font-medium text-foreground">{formatTime(history)}</span>
        </span>
      )}
    </div>
  )
}
