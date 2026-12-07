'use client'

import * as React from 'react'
import { useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useTranslations } from 'next-intl'
import Segmented from '@/shared/ui/segmented/Segmented'
import CategoryIcon from '@/components/ui/category-icon'
import PuzzleIcon from '@/components/ui/puzzle-icon'
import { cn } from '@/shared/lib/utils'
import formatTime from '@/shared/lib/formatTime'
import calcCurrentAo from '@/shared/lib/statistics/calcCurrentAo'
import calcBestAo from '@/shared/lib/statistics/calcBestAo'
import getBestTime from '@/shared/lib/statistics/getBestTime'
import { DEFAULT_RAIL_AVERAGES, DESKTOP_MIN_WIDTH, resolveAverages } from '@/shared/lib/statistics/averageSizes'
import { useMinWidth } from '@/shared/model/use-min-width'
import { useSettingsStore } from '@/shared/model/settings/useSettingsStore'
import { rollingAo } from '@/shared/lib/statistics/rollingAo'
import { Solve } from '@/entities/solve/model/types'
import { mergeSolvesNewestFirst, sortSolvesNewestFirst } from '@/entities/solve/lib/sortSolves'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { useTimerRailStore } from '@/features/timer-solves-rail/model/useTimerRailStore'
import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import SolveDetails from '@/features/manage-solves/ui/SolveDetails'
import SolvesTrend from '@/shared/ui/solves-trend/SolvesTrend'
import SolveRowMenu from '@/features/timer-solves-rail/ui/SolveRowMenu'
import RailStatValue from '@/features/timer-solves-rail/ui/RailStatValue'
import { useEnteringRow } from '@/features/timer-solves-rail/model/useEnteringRow'
import styles from './timer-solves-rail.module.css'

type RailTab = 'category' | 'cube'

const GRID_COLS = '1.3rem minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr)'
const STAT_COLS = '3.5rem minmax(0, 1fr) minmax(0, 1fr)'
const ROW_HEIGHT = 36

export default function TimerSolvesRail() {
  const [tab, setTab] = useState<RailTab>('category')
  const isOpen = useTimerRailStore((state) => state.isOpen)
  const [isCollapsed, setIsCollapsed] = useState(!isOpen)
  const isDesktop = useMinWidth(DESKTOP_MIN_WIDTH)
  const isVisible = isDesktop && (isOpen || !isCollapsed)
  const selectedCube = useTimerStore((state) => state.selectedCube)
  const cubes = useTimerStore((state) => state.cubes)
  const railAverages = useSettingsStore((state) => state.settings.features.railAverages)
  const scrollRef = useRef<HTMLDivElement>(null)
  const open = useOverlayStore((state) => state.open)
  const t = useTranslations('Index.SolvesRail')
  const [menu, setMenu] = useState<{ id: string; x: number; y: number } | null>(null)

  const openSolveDetails = (solve: Solve) => {
    open({ id: 'solve-details', metadata: { ...solve }, component: <SolveDetails /> })
  }

  const tabs: { value: RailTab; icon: React.ReactNode; label: string }[] = [
    { value: 'category', icon: <CategoryIcon size={16} />, label: t('category') },
    { value: 'cube', icon: <PuzzleIcon size={16} />, label: t('cube') }
  ]

  const solves = useMemo<Solve[]>(() => {
    if (!selectedCube || !isVisible) return []
    if (tab === 'cube') return sortSolvesNewestFirst(selectedCube.solves.session)
    return mergeSolvesNewestFirst(
      (cubes ?? []).filter((cube) => cube.category === selectedCube.category).map((cube) => cube.solves?.session ?? [])
    )
  }, [cubes, selectedCube, tab, isVisible])

  const { stats, bestTime, bestAo5, bestAo12 } = useMemo(() => {
    const actualAo = (n: number) => {
      if (solves.length < n) return '-'
      const ao = calcCurrentAo(solves, n)
      return ao === 0 ? 'DNF' : formatTime(ao)
    }

    const bestAo = (n: number) => {
      const best = calcBestAo(solves, n)
      return Number.isFinite(best) && best > 0 ? formatTime(best) : '-'
    }

    const valid = solves.filter((solve) => !solve.dnf)
    const current = solves[0]
    const bestTime = valid.length === 0 ? null : getBestTime({ solves: valid })
    const actualSingle = !current ? '-' : current.dnf ? 'DNF' : formatTime(current.time)
    const bestSingle = bestTime === null ? '-' : formatTime(bestTime)

    const stat = (label: string, n: number, actual: string, best: string) => ({
      label,
      actual,
      best,
      isRecord: solves.length > n && actual !== '-' && actual !== 'DNF' && actual === best
    })

    return {
      bestTime,
      bestAo5: bestAo(5),
      bestAo12: bestAo(12),
      stats: [
        stat(t('single'), 1, actualSingle, bestSingle),
        ...resolveAverages(railAverages, DEFAULT_RAIL_AVERAGES).map((size) =>
          stat(`Ao${size}`, size, actualAo(size), bestAo(size))
        )
      ]
    }
  }, [solves, t, railAverages])

  const rows = useMemo(() => {
    const ao5Values = rollingAo(solves, 5)
    const ao12Values = rollingAo(solves, 12)
    const formatAo = (values: Float64Array, index: number) => {
      if (index >= values.length) return '-'
      return values[index] === 0 ? 'DNF' : formatTime(values[index])
    }
    return solves.map((solve, index) => {
      const ao5 = formatAo(ao5Values, index)
      const ao12 = formatAo(ao12Values, index)
      return {
        id: solve.id,
        dnf: solve.dnf,
        plus2: solve.plus2,
        time: solve.dnf ? 'DNF' : formatTime(solve.time),
        number: solves.length - index,
        isBest: solves.length > 1 && !solve.dnf && solve.time === bestTime,
        ao5,
        ao12,
        isBestAo5: solves.length > 5 && ao5 !== '-' && ao5 === bestAo5,
        isBestAo12: solves.length > 12 && ao12 !== '-' && ao12 === bestAo12
      }
    })
  }, [solves, bestTime, bestAo5, bestAo12])

  const listKey = `${tab}:${selectedCube?.id ?? ''}`
  const enteringId = useEnteringRow(listKey, rows[0]?.id, rows.length)

  const menuSolve = menu ? solves.find((solve) => solve.id === menu.id) : undefined

  const openRowMenu = (event: React.MouseEvent<HTMLButtonElement>, solve: Solve) => {
    event.preventDefault()
    const fromKeyboard = event.clientX === 0 && event.clientY === 0
    const rect = event.currentTarget.getBoundingClientRect()
    setMenu({
      id: solve.id,
      x: fromKeyboard ? rect.left : event.clientX,
      y: fromKeyboard ? rect.bottom : event.clientY
    })
  }

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10
  })

  return (
    <motion.aside
      data-testid="timer-solves-rail"
      data-timer-chrome
      initial={false}
      animate={{ width: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
      transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
      onAnimationComplete={() => setIsCollapsed(!isOpen)}
      className="hidden md:flex shrink-0 min-h-0 overflow-hidden"
    >
      <div className="flex h-full w-52 lg:w-64 min-h-0 flex-col overflow-hidden border-s border-border glass-25 backdrop-blur-md">
        {/* Switch */}
        <div className="p-2">
          <Segmented
            value={tab}
            onChange={setTab}
            options={tabs}
            layoutId="timer-rail-tab-indicator"
            className="w-full [&>button]:flex-1 [&>button]:justify-center"
          />
        </div>

        {/* Stats */}
        <div className="px-3 pb-3">
          <div
            className="grid items-end gap-x-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
            style={{ gridTemplateColumns: STAT_COLS }}
          >
            <span />
            <span className="truncate text-right">{t('current')}</span>
            <span className="truncate text-right">{t('best')}</span>
          </div>
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="grid items-baseline gap-x-2 py-0.5"
              style={{ gridTemplateColumns: STAT_COLS }}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {stat.label}
              </span>
              <RailStatValue
                key={`${listKey}-actual`}
                value={stat.actual}
                className={cn(
                  'font-mono text-xs tabular-nums',
                  stat.isRecord ? 'font-semibold text-record' : 'text-muted-foreground'
                )}
              />
              <RailStatValue
                key={`${listKey}-best`}
                value={stat.best}
                className="font-mono text-xs font-semibold tabular-nums text-foreground"
              />
            </div>
          ))}
          <SolvesTrend solves={solves} bestTime={bestTime} />
        </div>

        {/* Column header */}
        <div
          className="grid items-center gap-1.5 border-y border-border bg-muted/30 px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
          style={{ gridTemplateColumns: GRID_COLS }}
        >
          <span>#</span>
          <span className="text-right">{t('time')}</span>
          <span className="text-right">Ao5</span>
          <span className="text-right">Ao12</span>
        </div>

        {/* Rows (virtualized) */}
        {rows.length === 0 ? (
          <p className="px-3 py-6 text-center text-xs text-muted-foreground">
            {!selectedCube ? t('select-cube') : t('no-solves')}
          </p>
        ) : (
          <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto scrollbar-hide">
            <div key={listKey} style={{ height: virtualizer.getTotalSize(), width: '100%', position: 'relative' }}>
              {virtualizer.getVirtualItems().map((virtualRow) => {
                const row = rows[virtualRow.index]
                const solve = solves[virtualRow.index]
                return (
                  <div
                    key={row.id}
                    className={styles.row}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: ROW_HEIGHT,
                      transform: `translateY(${virtualRow.start}px)`
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => openSolveDetails(solve)}
                      onContextMenu={(event) => openRowMenu(event, solve)}
                      className={cn(
                        'relative grid h-full w-full cursor-pointer items-center gap-1.5 border-b border-border/50 px-2 text-left transition-colors hover:bg-accent/50',
                        virtualRow.index === 0 && 'bg-accent/30',
                        row.id === enteringId && styles.entering,
                        menu?.id === row.id && 'bg-accent/60'
                      )}
                      style={{ gridTemplateColumns: GRID_COLS }}
                    >
                      {virtualRow.index === 0 && (
                        <span aria-hidden className="absolute inset-y-2 left-0 w-0.5 bg-primary" />
                      )}
                      <span className="text-xs font-semibold tabular-nums text-muted-foreground/70">{row.number}</span>

                      <span
                        className={cn(
                          'text-right font-mono text-sm font-semibold tabular-nums',
                          row.dnf && 'text-destructive',
                          row.isBest && 'text-record'
                        )}
                      >
                        {row.time}
                        {row.plus2 && <span className="text-destructive">+</span>}
                      </span>

                      <span
                        className={cn(
                          'text-right font-mono text-xs tabular-nums',
                          row.isBestAo5 ? 'font-semibold text-record' : 'text-muted-foreground'
                        )}
                      >
                        {row.ao5}
                      </span>

                      <span
                        className={cn(
                          'text-right font-mono text-xs tabular-nums',
                          row.isBestAo12 ? 'font-semibold text-record' : 'text-muted-foreground'
                        )}
                      >
                        {row.ao12}
                      </span>
                    </button>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
      {menu && menuSolve && (
        <SolveRowMenu
          key={`${menu.id}-${menu.x}-${menu.y}`}
          solve={menuSolve}
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          onOpenDetails={openSolveDetails}
        />
      )}
    </motion.aside>
  )
}
