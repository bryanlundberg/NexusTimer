import { useTranslations } from 'next-intl'
import { Button, buttonVariants } from '@/components/ui/button'
import { ShuffleGlyph } from '@/components/ui/glyph-icons'
import type { BuyStage } from '@/features/buy-plus/model/useBuyPlus'
import { BuyPlusButton } from '@/features/buy-plus/ui/BuyPlusButton'
import { Link } from '@/shared/config/i18n/navigation'

interface PlusActionsProps {
  stage: BuyStage
  onScramble: () => void
  onBuy: () => void
}

export function PlusActions({ stage, onScramble, onBuy }: PlusActionsProps) {
  const t = useTranslations('Index.ProfileStyle')
  const isBusy = stage !== 'idle'

  return (
    <div className="flex gap-2 lg:grid lg:grid-cols-2">
      <Button type="button" variant="outline" onClick={onScramble} disabled={isBusy} className="h-11 gap-2 max-lg:w-11">
        <ShuffleGlyph className="size-4" />
        <span className="max-lg:sr-only">{t('scramble')}</span>
      </Button>
      <Link href="/account" className={buttonVariants({ variant: 'ghost', className: 'h-11 max-lg:hidden' })}>
        {t('cancel')}
      </Link>
      <BuyPlusButton stage={stage} onBuy={onBuy} className="min-w-0 flex-1 lg:col-span-2" />
    </div>
  )
}
