'use client'

import { useTranslations } from 'next-intl'
import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import AlgorithmNotation from '@/shared/ui/algorithm-notation/AlgorithmNotation'
import AlgorithmRender from '@/shared/ui/puzzle/AlgorithmRender'
import type { CaseRender } from '@/shared/lib/puzzle/caseRender'
import type { AlgorithmCollection } from '@/features/algorithms-list/model/types'

interface TrainerAlgorithmsModalProps {
  algCase: AlgorithmCollection
  vizConfig: CaseRender
}

export default function TrainerAlgorithmsModal({ algCase, vizConfig }: TrainerAlgorithmsModalProps) {
  const t = useTranslations('Index.TrainerPage.algorithmsModal')

  return (
    <DialogContent className="flex max-h-[80dvh] flex-col gap-4 overflow-hidden sm:max-w-md">
      <div className="flex shrink-0 items-center gap-4">
        <div className="size-24 shrink-0">
          <AlgorithmRender config={vizConfig} width="100%" height="100%" className="size-full" />
        </div>
        <DialogHeader className="min-w-0 text-left">
          <DialogTitle className="font-display text-2xl font-bold">{algCase.name}</DialogTitle>
          <DialogDescription>{algCase.group}</DialogDescription>
        </DialogHeader>
      </div>

      <ol
        aria-label={t('title')}
        className="scrollbar-hide flex min-h-0 flex-col divide-y divide-border/60 overflow-y-auto"
      >
        {algCase.algs.map((alg) => (
          <li key={alg.id} className="flex min-w-0 flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
            {alg.label && <span className="text-[13px] text-muted-foreground">{alg.label}</span>}
            <AlgorithmNotation alg={alg.moves} className="text-lg" />
          </li>
        ))}
      </ol>
    </DialogContent>
  )
}
