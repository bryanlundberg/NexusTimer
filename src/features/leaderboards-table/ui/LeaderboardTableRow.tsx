'use client'

import { motion } from 'motion/react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { PlayGlyph } from '@/components/ui/glyph-icons'
import formatTime from '@/shared/lib/formatTime'
import { formatTps } from '@/shared/lib/formatTps'
import dayjs from '@/shared/lib/dayjs'
import useLeaderboardRow from '@/features/leaderboards-table/model/useLeaderboardRow'
import { useSolveAnalysis } from '@/features/leaderboards-table/model/useSolveAnalysis'
import { TimeDisplay } from '@/features/leaderboards-table/ui/TimeDisplay'
import { UserCell } from '@/features/leaderboards-table/ui/UserCell'
import { GRID } from '@/features/leaderboards-table/ui/LeaderboardTable'
import type { LeaderboardSolve } from '@nexustimer/contracts'
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/shared/lib/utils'
import { PODIUM_CHIP } from '@/shared/const/podium'
import { FaceGlyph } from '@/shared/ui/face-glyph/FaceGlyph'
import { startFaceLayer } from '@/shared/lib/startFaceLayer'
import { useSession } from '@/shared/model/useSession'

interface LeaderboardTableRowProps {
  solve: LeaderboardSolve
  index: number
}

export default function LeaderboardTableRow({ solve, index }: LeaderboardTableRowProps) {
  const t = useTranslations('Index.LeaderboardsPage.table')
  const locale = useLocale()
  const { openModal } = useLeaderboardRow(solve)
  const analysis = useSolveAnalysis(solve)
  const tColors = useTranslations('Index.MainColors.colors')
  const startColor = startFaceLayer(analysis)
  const { data: session } = useSession()

  if (!solve?.user) return null

  const rank = index + 1
  const isViewer = Boolean(session?.user?.id) && session?.user?.id === solve.user._id
  const hasReplay = Boolean(solve.replay?.moves?.length)
  const tps = analysis?.tps != null ? formatTps(analysis.tps) : null
  const moveCount = analysis ? analysis.turnCount : null
  const date = dayjs(solve.createdAt).locale(locale).format('ll')

  return (
    <motion.div
      onClick={hasReplay ? openModal : undefined}
      variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={cn(
        `grid ${GRID} items-center gap-x-4 px-3 py-2.5 border-b border-border/40 last:border-b-0 transition-colors duration-150`,
        hasReplay && 'hover:bg-muted/40 cursor-pointer',
        isViewer && 'bg-primary/10 shadow-[inset_2px_0_0_var(--primary)] hover:bg-primary/15'
      )}
    >
      {rank <= 3 ? (
        <span
          className={cn(
            'flex size-6 items-center justify-center justify-self-end font-display text-[11px] font-bold select-none',
            PODIUM_CHIP[index]
          )}
        >
          {rank}
        </span>
      ) : (
        <span className="font-mono text-xs tabular-nums text-right text-muted-foreground select-none">
          {String(rank).padStart(2, '0')}
        </span>
      )}

      <div className="flex min-w-0 flex-col gap-0.5">
        <UserCell user={solve.user} />
        <span className="truncate pl-9 text-[11px] text-muted-foreground tabular-nums sm:hidden">
          {date}
          {tps && ` · ${tps} ${t('tps')}`}
        </span>
      </div>

      <span className="hidden text-[10px] font-mono text-muted-foreground/70 tabular-nums sm:block">
        {tps ?? t('not-available')}
      </span>

      <span className="hidden text-[10px] font-mono text-muted-foreground/70 tabular-nums sm:block">
        {moveCount ?? t('not-available')}
      </span>

      <div className="flex min-w-0 items-center gap-1 justify-self-end sm:justify-self-auto">
        {startColor && (
          <span role="img" aria-label={tColors(startColor)} title={tColors(startColor)} className="mr-1 inline-flex">
            <FaceGlyph color={startColor} className="size-3.5" />
          </span>
        )}
        <TimeDisplay value={formatTime(solve.time)} isRecord={rank === 1} />
        {hasReplay && (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={t('watch-replay')}
                onClick={(event) => {
                  event.stopPropagation()
                  openModal()
                }}
                className="inline-flex size-6 shrink-0 items-center justify-center text-primary outline-none transition-colors hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-10"
              >
                <PlayGlyph className="size-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent>{t('watch-replay')}</TooltipContent>
          </Tooltip>
        )}
      </div>

      <span className="hidden text-xs text-muted-foreground tabular-nums sm:block">{date}</span>
    </motion.div>
  )
}
