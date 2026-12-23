'use client'

import type { CaseViz } from '@nexustimer/algorithms'
import type { RankedCase } from '@/features/trainer/lib/methodOverview'
import TrainerCaseRow from '@/features/trainer/ui/TrainerCaseRow'

interface TrainerCasePaceChartProps {
  ranked: RankedCase[]
  puzzle: string
  vizDefaults: CaseViz
  targetMs: number
  onSelectCase: (caseId: string) => void
}

export default function TrainerCasePaceChart({
  ranked,
  puzzle,
  vizDefaults,
  targetMs,
  onSelectCase
}: TrainerCasePaceChartProps) {
  const slowestMs = ranked[ranked.length - 1]?.avgMs

  return (
    <div className="flex flex-col divide-y divide-border/60">
      {ranked.toReversed().map((r) => (
        <TrainerCaseRow
          key={r.algCase.id}
          ranked={r}
          puzzle={puzzle}
          vizDefaults={vizDefaults}
          targetMs={targetMs}
          slowestMs={slowestMs}
          onSelect={onSelectCase}
        />
      ))}
    </div>
  )
}
