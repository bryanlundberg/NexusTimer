import { ArrowDownGlyph, ArrowUpGlyph, StarGlyph, PlayGlyph } from '@/components/ui/glyph-icons'
import { useLocale, useTranslations } from 'next-intl'
import dayjs from '@/shared/lib/dayjs'
import type { Cube } from '@/entities/cube/model/types'
import { CubeColorDot } from '@/shared/ui/category-badge/CubeColorDot'
import { CubeCategoryIcon } from '@/shared/ui/cube-category-icon/CubeCategoryIcon'
import { CubeRecentSpark } from '@/features/manage-cubes/ui/CubeRecentSpark'
import formatTime from '@/shared/lib/formatTime'
import { cn } from '@/shared/lib/utils'
import { useCubeActions } from '@/features/manage-cubes/model/useCubeActions'
import { type CurrentAverage, useCubeSolveSummary } from '@/features/manage-cubes/model/useCubeSolveSummary'
import { CubeRowStat } from '@/features/manage-cubes/ui/CubeRowStat'
import { CubeRowMenu } from '@/features/manage-cubes/ui/CubeRowMenu'
import { CUBE_ROW_GRID, HIDE_ON_ENGAGE, SHOW_ON_ENGAGE } from '@/features/manage-cubes/ui/cubeRowGrid'

function formatAverage({ value, isDnf }: CurrentAverage) {
  if (isDnf) return 'DNF'
  return value === null ? '--' : formatTime(value)
}

export function CubeRow({ cube }: { cube: Cube }) {
  const t = useTranslations('Index')
  const { handleRedirect } = useCubeActions(cube)
  const locale = useLocale()
  const { uniqueSolves, recentSolves, bestTime, ao5, ao12, ao12Delta, lastSolveAt } = useCubeSolveSummary(cube)

  const sessionCount = cube.solves.session.length
  const isActive = sessionCount > 0
  const isUnused = uniqueSolves === 0

  return (
    <div
      className={cn(
        `group relative grid ${CUBE_ROW_GRID} items-center gap-x-3 px-3 py-3.5 transition-colors duration-150 @md:gap-x-4`,
        'pointer-fine:hover:bg-foreground/[0.05] has-[[data-cube-nav]:active]:bg-foreground/10',
        'has-[[data-cube-nav]:focus-visible]:bg-foreground/10 has-[[data-cube-nav]:focus-visible]:shadow-[inset_3px_0_0_var(--foreground)]'
      )}
    >
      <div aria-hidden className="relative grid size-11 place-items-center bg-foreground/[0.07]">
        <CubeCategoryIcon
          category={cube.category}
          className="size-6 text-foreground/85 pointer-fine:group-hover:invisible pointer-fine:group-has-[[data-cube-nav]:focus-visible]:invisible"
        />
        <PlayGlyph className="invisible absolute size-5 text-primary pointer-fine:group-hover:visible pointer-fine:group-has-[[data-cube-nav]:focus-visible]:visible" />
      </div>

      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            data-cube-nav
            onClick={handleRedirect}
            data-testid={`cube-name-${cube.name}`}
            className="min-w-0 cursor-pointer truncate text-left text-base font-semibold leading-6 outline-none transition-colors group-hover:text-primary after:absolute after:inset-0"
          >
            {cube.name}
          </button>
          {cube.favorite && <StarGlyph aria-hidden className="size-3.5 shrink-0 fill-record text-record" />}
        </div>
        <div className="flex min-w-0 items-center gap-1.5 truncate text-xs text-muted-foreground tabular-nums">
          <CubeColorDot category={cube.category} />
          <span className="font-mono">{cube.category}</span>
          {isActive && sessionCount !== uniqueSolves && (
            <span className="whitespace-nowrap">
              · {sessionCount} <span className="lowercase [:lang(de)_&]:normal-case">{t('SolvesRail.session')}</span>
            </span>
          )}
          <span className="whitespace-nowrap">
            · {uniqueSolves} <span className="lowercase [:lang(de)_&]:normal-case">{t('CubesPage.total')}</span>
          </span>
        </div>
      </div>

      <CubeRowStat label={t('CubesPage.last-used')} className={cn('hidden @3xl:flex', isUnused && 'invisible')}>
        <span className="truncate text-xs text-muted-foreground">
          {lastSolveAt === null ? '--' : dayjs(lastSolveAt).locale(locale).fromNow()}
        </span>
      </CubeRowStat>

      <CubeRowStat label="Ao5" className={cn('hidden @xl:flex', isUnused && 'invisible')}>
        <span className="font-mono text-sm tabular-nums">{formatAverage(ao5)}</span>
      </CubeRowStat>

      <CubeRowStat label="Ao12" className={cn('hidden @2xl:flex', isUnused && 'invisible')}>
        {ao12Delta !== null && Math.abs(ao12Delta) >= 10 && (
          <span
            className={cn(
              'inline-flex items-center text-[11px] tabular-nums',
              ao12Delta < 0 ? 'text-success' : 'text-muted-foreground'
            )}
          >
            {ao12Delta < 0 ? <ArrowDownGlyph className="size-3" /> : <ArrowUpGlyph className="size-3" />}
            {formatTime(Math.abs(ao12Delta))}s
          </span>
        )}
        <span className="font-mono text-sm tabular-nums">{formatAverage(ao12)}</span>
      </CubeRowStat>

      <div className={cn('hidden justify-end @md:flex', isUnused && 'invisible')}>
        <CubeRecentSpark solves={recentSolves} bestTime={bestTime} />
      </div>

      <div className="flex min-w-20 items-center justify-end gap-1 justify-self-end">
        <div className={cn('flex flex-col items-end gap-1', isUnused && 'invisible', HIDE_ON_ENGAGE)}>
          <span className="text-[11px] leading-none text-muted-foreground">{t('HomePage.best')}</span>
          <span
            className={cn(
              'font-mono text-xl font-semibold tabular-nums leading-none',
              bestTime === null ? 'text-muted-foreground' : 'text-foreground'
            )}
          >
            {bestTime === null ? '--' : formatTime(bestTime)}
          </span>
        </div>
        <CubeRowMenu cube={cube} className={cn(SHOW_ON_ENGAGE, 'pointer-coarse:-mr-3')} />
      </div>
    </div>
  )
}
