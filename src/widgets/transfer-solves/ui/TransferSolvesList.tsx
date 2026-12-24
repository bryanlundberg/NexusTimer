'use client'

import { useCallback, useMemo, useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useLocale } from 'next-intl'
import { dayLabel } from '@/entities/chat/lib/chat-dates'
import type { Solve } from '@/entities/solve/model/types'
import { groupSolvesByDay } from '@/widgets/transfer-solves/lib/groupSolvesByDay'
import TransferDayRow from '@/widgets/transfer-solves/ui/TransferDayRow'
import TransferSolveRow from '@/widgets/transfer-solves/ui/TransferSolveRow'

const DAY_HEIGHT = 60
const SOLVE_HEIGHT = 56

interface TransferSolvesListProps {
  solves: Solve[]
  selected: readonly string[]
  onChange: (ids: string[]) => void
}

export default function TransferSolvesList({ solves, selected, onChange }: TransferSolvesListProps) {
  'use no memo'
  const locale = useLocale()
  const scrollRef = useRef<HTMLDivElement>(null)
  const rows = useMemo(() => groupSolvesByDay(solves), [solves])
  const selectedIds = useMemo(() => new Set(selected), [selected])

  const getItemKey = useCallback(
    (index: number) => {
      const row = rows[index]
      return row.type === 'day' ? row.key : row.solve.id
    },
    [rows]
  )

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: (index) => (rows[index].type === 'day' ? DAY_HEIGHT : SOLVE_HEIGHT),
    getItemKey,
    overscan: 8
  })

  const toggle = (ids: string[], isSelected: boolean) => {
    const next = new Set(selectedIds)
    for (const id of ids) {
      if (isSelected) next.delete(id)
      else next.add(id)
    }
    onChange([...next])
  }

  const renderRow = (index: number) => {
    const row = rows[index]
    if (row.type === 'day') {
      const isSelected = row.ids.every((id) => selectedIds.has(id))
      return (
        <TransferDayRow
          label={dayLabel(new Date(row.date).toISOString(), locale)}
          count={row.ids.length}
          selected={isSelected}
          onToggle={() => toggle(row.ids, isSelected)}
        />
      )
    }
    const isSelected = selectedIds.has(row.solve.id)
    return (
      <TransferSolveRow
        solve={row.solve}
        locale={locale}
        selected={isSelected}
        onToggle={() => toggle([row.solve.id], isSelected)}
      />
    )
  }

  return (
    <div ref={scrollRef} className="scrollbar-hide min-h-0 flex-1 overflow-y-auto">
      <div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map((item) => (
          <div
            key={item.key}
            className="absolute inset-x-0 top-0"
            style={{ height: item.size, transform: `translateY(${item.start}px)` }}
          >
            {renderRow(item.index)}
          </div>
        ))}
      </div>
    </div>
  )
}
