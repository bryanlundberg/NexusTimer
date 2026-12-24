import type { Solve } from '@/entities/solve/model/types'
import dayjs from '@/shared/lib/dayjs'

type DayRow = { type: 'day'; key: string; date: number; ids: string[] }

export type TransferRow = DayRow | { type: 'solve'; solve: Solve }

export function groupSolvesByDay(solves: readonly Solve[]): TransferRow[] {
  const rows: TransferRow[] = []
  let day: DayRow | undefined

  for (const solve of solves) {
    const key = dayjs(solve.endTime).format('YYYY-MM-DD')
    if (day?.key !== key) {
      day = { type: 'day', key, date: solve.endTime, ids: [] }
      rows.push(day)
    }
    day.ids.push(solve.id)
    rows.push({ type: 'solve', solve })
  }

  return rows
}
