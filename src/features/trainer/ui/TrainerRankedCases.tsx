import type { ReactNode } from 'react'
import type { CaseViz } from '@nexustimer/algorithms'
import type { RankedCase } from '@/features/trainer/lib/methodOverview'
import TrainerCaseRow from '@/features/trainer/ui/TrainerCaseRow'

interface TrainerRankedCasesProps {
  title: string
  cases: RankedCase[]
  puzzle: string
  vizDefaults: CaseViz
  targetMs: number
  onSelectCase: (caseId: string) => void
  action?: ReactNode
}

export default function TrainerRankedCases({
  title,
  cases,
  puzzle,
  vizDefaults,
  targetMs,
  onSelectCase,
  action
}: TrainerRankedCasesProps) {
  return (
    <section className="flex flex-col gap-1">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <h2 className="font-display text-xl font-bold tracking-tight">{title}</h2>
        {action}
      </div>
      <div className="flex flex-col divide-y divide-border/60">
        {cases.map((r) => (
          <TrainerCaseRow
            key={r.algCase.id}
            ranked={r}
            puzzle={puzzle}
            vizDefaults={vizDefaults}
            targetMs={targetMs}
            onSelect={onSelectCase}
          />
        ))}
      </div>
    </section>
  )
}
