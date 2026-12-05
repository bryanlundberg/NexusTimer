import { useTranslations } from 'next-intl'
import { type GlyphIcon, GaugeGlyph, PointerGlyph, PauseCircleGlyph, WorkflowGlyph } from '@/components/ui/glyph-icons'
import { cn } from '@/shared/lib/utils'
import { formatTps } from '@/shared/lib/formatTps'
import type { SmartCubeStats } from '@/features/smart-cube-stats/lib/computeSmartCubeStats'

interface SmartStatCardsProps {
  stats: SmartCubeStats
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent
}: {
  icon: GlyphIcon
  label: string
  value: string
  sub?: string
  accent: string
}) {
  return (
    <div className="flex flex-col gap-1 py-0.5">
      <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        <Icon className={cn('size-3', accent)} />
        {label}
      </span>
      <span className="text-xl font-semibold tabular-nums leading-none">{value}</span>
      {sub && <span className="text-[11px] text-muted-foreground tabular-nums">{sub}</span>}
    </div>
  )
}

export default function SmartStatCards({ stats }: SmartStatCardsProps) {
  const t = useTranslations('Index.StatsPage')

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-3 py-1 sm:grid-cols-4">
      <StatCard
        icon={GaugeGlyph}
        label={t('smart-avg-tps')}
        value={stats.avgTps > 0 ? formatTps(stats.avgTps) : '—'}
        sub={t('smart-per-solve')}
        accent="text-cube-blue"
      />
      <StatCard
        icon={PointerGlyph}
        label={t('smart-avg-moves')}
        value={stats.avgMoves > 0 ? stats.avgMoves.toFixed(1) : '—'}
        sub={t('smart-per-solve')}
        accent="text-cube-yellow"
      />
      <StatCard
        icon={PauseCircleGlyph}
        label={t('smart-avg-pauses')}
        value={stats.avgPauses > 0 ? stats.avgPauses.toFixed(1) : '—'}
        sub={t('smart-per-solve')}
        accent="text-cube-green"
      />
      <StatCard
        icon={WorkflowGlyph}
        label={t('smart-method')}
        value={stats.method && stats.method !== 'unknown' ? stats.method : '—'}
        accent="text-cube-orange"
      />
    </div>
  )
}
