'use client'

import { useRouter } from '@/shared/config/i18n/navigation'
import { useTranslations } from 'next-intl'
import { DumbbellGlyph } from '@/components/ui/glyph-icons'
import { Button } from '@/components/ui/button'
import { cn } from '@/shared/lib/utils'
import { useTrainerStore } from '@/features/trainer/model/useTrainerStore'

interface TrainerCTAProps {
  methodSlug: string
  className?: string
}

export default function TrainerCTA({ methodSlug, className }: TrainerCTAProps) {
  const t = useTranslations('Index.TrainerPage.cta')
  const router = useRouter()
  const setMethod = useTrainerStore((s) => s.setMethod)

  const handleStart = () => {
    setMethod(methodSlug)
    router.push('/algorithms/trainer')
  }

  return (
    <Button size="sm" variant="default" onClick={handleStart} className={cn('pointer-coarse:h-10', className)}>
      <DumbbellGlyph className="size-3.5" />
      {t('practiceNow')}
    </Button>
  )
}
