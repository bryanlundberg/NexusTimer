'use client'

import { useLocale, useTranslations } from 'next-intl'
import type { LeaderboardSolve } from '@nexustimer/contracts'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { PlayGlyph } from '@/components/ui/glyph-icons'
import { formatTps } from '@/shared/lib/formatTps'
import dayjs from '@/shared/lib/dayjs'
import { formatShortDate } from '@/shared/lib/formatShortDate'
import { startFaceLayer } from '@/shared/lib/startFaceLayer'
import { FaceGlyph } from '@/shared/ui/face-glyph/FaceGlyph'
import useLeaderboardRow from '@/features/leaderboards-table/model/useLeaderboardRow'
import { useSolveAnalysis } from '@/features/leaderboards-table/model/useSolveAnalysis'
import LeaderboardRow from '@/features/leaderboards-table/ui/LeaderboardRow'

interface LeaderboardTableRowProps {
  id?: string
  solve: LeaderboardSolve
  rank: number
  isViewer: boolean
}

export default function LeaderboardTableRow({ id, solve, rank, isViewer }: LeaderboardTableRowProps) {
  const t = useTranslations('Index.LeaderboardsPage.table')
  const tColors = useTranslations('Index.MainColors.colors')
  const locale = useLocale()
  const { openModal } = useLeaderboardRow(solve)
  const analysis = useSolveAnalysis(solve)
  const startColor = startFaceLayer(analysis)

  if (!solve?.user) return null

  const hasReplay = Boolean(solve.replay?.moves?.length)
  const tps = analysis?.tps != null ? formatTps(analysis.tps) : null
  const date = dayjs(solve.createdAt).locale(locale).format('ll')

  return (
    <LeaderboardRow
      id={id}
      rank={rank}
      user={solve.user}
      time={solve.time}
      meta={[tps && `${tps} ${t('tps')}`, formatShortDate(solve.createdAt, locale)].filter(Boolean).join(' · ')}
      cells={[
        tps ? { value: tps, unit: t('tps') } : { value: '' },
        analysis ? { value: String(analysis.turnCount), unit: t('moves') } : { value: '' },
        { value: date, wide: true }
      ]}
      isViewer={isViewer}
      onOpen={hasReplay ? openModal : undefined}
      marker={
        startColor && (
          <span role="img" aria-label={tColors(startColor)} title={tColors(startColor)} className="inline-flex">
            <FaceGlyph color={startColor} className="size-4" />
          </span>
        )
      }
      action={
        hasReplay ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={t('watch-replay')}
                onClick={(event) => {
                  event.stopPropagation()
                  openModal()
                }}
                className="-mr-2 inline-flex size-9 shrink-0 cursor-pointer items-center justify-center outline-none transition-colors hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-11"
              >
                <PlayGlyph className="size-4" />
              </button>
            </TooltipTrigger>
            <TooltipContent>{t('watch-replay')}</TooltipContent>
          </Tooltip>
        ) : (
          <span className="-mr-2 size-9 shrink-0 pointer-coarse:size-11" aria-hidden />
        )
      }
    />
  )
}
