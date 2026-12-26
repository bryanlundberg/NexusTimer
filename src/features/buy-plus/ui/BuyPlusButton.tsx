import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { SpinnerGlyph } from '@/components/ui/glyph-icons'
import { PLUS_PRICE } from '@/shared/config/plus'
import { cn } from '@/shared/lib/utils'
import type { BuyStage } from '../model/useBuyPlus'

interface BuyPlusButtonProps {
  stage: BuyStage
  onBuy: () => void
  className?: string
}

export function BuyPlusButton({ stage, onBuy, className }: BuyPlusButtonProps) {
  const t = useTranslations('Index.Plus')

  return (
    <Button type="button" onClick={onBuy} disabled={stage !== 'idle'} className={cn('h-11', className)}>
      {stage !== 'idle' && <SpinnerGlyph className="size-4 animate-spin" />}
      {stage === 'activating' ? t('activating') : t('get', { price: PLUS_PRICE })}
    </Button>
  )
}
