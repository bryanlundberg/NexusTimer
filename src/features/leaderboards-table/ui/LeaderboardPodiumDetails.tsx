'use client'

import { useLocale, useTranslations } from 'next-intl'
import type { LeaderboardSolve } from '@nexustimer/contracts'
import formatTime from '@/shared/lib/formatTime'
import { formatTps } from '@/shared/lib/formatTps'
import dayjs from '@/shared/lib/dayjs'
import { cn } from '@/shared/lib/utils'
import { useSolveAnalysis } from '@/features/leaderboards-table/model/useSolveAnalysis'
import { startFaceLayer } from '@/shared/lib/startFaceLayer'
import { FaceGlyph } from '@/shared/ui/face-glyph/FaceGlyph'

export default function LeaderboardPodiumDetails({ solve, isFirst }: { solve: LeaderboardSolve; isFirst: boolean }) {
  const t = useTranslations('Index.LeaderboardsPage.table')
  const tColors = useTranslations('Index.MainColors.colors')
  const locale = useLocale()
  const analysis = useSolveAnalysis(solve)
  const startColor = startFaceLayer(analysis)
  const tps = analysis?.tps != null ? formatTps(analysis.tps) : null
  const moveCount = analysis ? analysis.turnCount : null
  const date = dayjs(solve.createdAt).locale(locale).format('ll')

  return (
    <div className="flex flex-col items-center gap-1.5 pb-1">
      <span className="flex items-center gap-1.5">
        {startColor && (
          <span role="img" aria-label={tColors(startColor)} title={tColors(startColor)} className="inline-flex">
            <FaceGlyph color={startColor} className="size-3.5 sm:size-4" />
          </span>
        )}
        <span
          className={cn(
            'font-display font-semibold tabular-nums leading-none',
            isFirst ? 'text-3xl text-record sm:text-5xl' : 'text-2xl sm:text-3xl'
          )}
        >
          {formatTime(solve.time)}
        </span>
      </span>
      <span className="flex flex-wrap justify-center gap-x-2 text-[13px] text-muted-foreground tabular-nums">
        {tps && (
          <span>
            {tps} {t('tps')}
          </span>
        )}
        {moveCount != null && (
          <span>
            {moveCount} {t('moves')}
          </span>
        )}
        <span>{date}</span>
      </span>
    </div>
  )
}
