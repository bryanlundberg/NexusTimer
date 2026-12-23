import type { ReactNode } from 'react'
import type { CaseRender } from '@/shared/lib/puzzle/caseRender'
import { cn } from '@/shared/lib/utils'
import AlgorithmNotation from '@/shared/ui/algorithm-notation/AlgorithmNotation'
import DigitCells from '@/shared/ui/digit-cells/DigitCells'
import TrainerCaseSummary from '@/features/trainer/ui/TrainerCaseSummary'

interface TrainerCurrentCaseProps {
  caseGroup: string
  caseName: string
  setup: string
  currentTime: string
  timeColorClass?: string
  vizConfig?: CaseRender
  best?: string
  ao5?: string
  showSolveInfo?: boolean
  resultSlot?: ReactNode
  centerSlot?: ReactNode
}

export default function TrainerCurrentCase({
  caseGroup,
  caseName,
  setup,
  currentTime,
  timeColorClass,
  vizConfig,
  best,
  ao5,
  showSolveInfo = true,
  resultSlot,
  centerSlot
}: TrainerCurrentCaseProps) {
  const [intPart, decPart] = currentTime.includes('.')
    ? [currentTime.split('.')[0], '.' + currentTime.split('.')[1]]
    : [currentTime, '']

  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 py-4 [@media(max-height:700px)]:gap-3 [@media(max-height:700px)]:py-1">
      <TrainerCaseSummary
        name={caseName}
        group={caseGroup}
        best={best}
        ao5={ao5}
        vizConfig={!centerSlot && showSolveInfo ? vizConfig : undefined}
      />

      {centerSlot ?? (
        <>
          {setup && (
            <AlgorithmNotation
              alg={setup}
              triggers={false}
              className="max-w-3xl px-2 text-center text-xl sm:text-2xl"
            />
          )}

          <div
            className={cn(
              'flex items-baseline whitespace-nowrap font-display font-normal leading-none tabular-nums transition-colors',
              timeColorClass
            )}
          >
            <span className="text-7xl sm:text-8xl md:text-9xl">
              <DigitCells text={intPart} />
            </span>
            <span className="text-5xl opacity-40 sm:text-6xl md:text-7xl">
              <DigitCells text={decPart} />
            </span>
          </div>
        </>
      )}

      <div className="flex min-h-7 items-center justify-center text-center">{resultSlot}</div>
    </div>
  )
}
