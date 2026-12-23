import { useTranslations } from 'next-intl'
import { ChevronRightGlyph } from '@/components/ui/glyph-icons'
import { cn } from '@/shared/lib/utils'

interface AverageRowProps {
  label: string
  value: string
  session: string
  hint: string | null
  onOpen?: () => void
}

export default function AverageRow({ label, value, session, hint, onOpen }: AverageRowProps) {
  const t = useTranslations('Index.SolvesRail')
  const isEmpty = value === '--'

  return (
    <button
      type="button"
      onClick={onOpen}
      disabled={!onOpen}
      className="group -mx-2 flex min-h-16 w-[calc(100%+1rem)] cursor-pointer items-center gap-3 px-2 py-2 text-left outline-none transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring/60 active:bg-foreground/10 disabled:cursor-default disabled:hover:bg-transparent"
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn('truncate text-[15px] font-semibold', isEmpty ? 'text-muted-foreground' : 'text-foreground')}
        >
          {label}
        </span>
        {hint && <span className="truncate text-xs text-muted-foreground">{hint}</span>}
      </span>
      <span className="flex shrink-0 flex-col items-end gap-0.5 tabular-nums">
        <span
          className={cn(
            'font-display text-xl leading-tight font-semibold',
            isEmpty ? 'text-muted-foreground/60' : 'text-foreground'
          )}
        >
          {value}
        </span>
        {!isEmpty && (
          <span className="text-xs text-muted-foreground">
            {t('session')} <span className="font-medium text-foreground">{session}</span>
          </span>
        )}
      </span>
      <ChevronRightGlyph
        aria-hidden
        className={cn('size-4 shrink-0 text-muted-foreground group-hover:text-foreground', !onOpen && 'invisible')}
      />
    </button>
  )
}
