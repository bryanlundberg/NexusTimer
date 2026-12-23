'use client'

import { useRouter } from '@/shared/config/i18n/navigation'
import { useTranslations } from 'next-intl'
import { DumbbellGlyph } from '@/components/ui/glyph-icons'
import { Button } from '@/components/ui/button'
import { cn } from '@/shared/lib/utils'
import { useTrainerStore } from '@/features/trainer/model/useTrainerStore'

interface TrainerCTAProps {
  methodSlug: string
  group?: { name: string; caseIds: string[] } | null
  className?: string
}

export default function TrainerCTA({ methodSlug, group, className }: TrainerCTAProps) {
  const t = useTranslations('Index.TrainerPage.cta')
  const router = useRouter()
  const setMethod = useTrainerStore((s) => s.setMethod)
  const setPickedIds = useTrainerStore((s) => s.setPickedIds)

  const handleStart = () => {
    setMethod(methodSlug)
    if (group) setPickedIds(new Set(group.caseIds))
    router.push('/algorithms/trainer')
  }

  return (
    <Button size="xl" onClick={handleStart} className={cn('min-w-0 text-base', className)}>
      <DumbbellGlyph className="size-5" />
      <span className="truncate">{group ? t('practiceGroup', { group: group.name }) : t('practiceNow')}</span>
    </Button>
  )
}
