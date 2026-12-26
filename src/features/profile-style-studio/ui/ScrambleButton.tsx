import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { ShuffleGlyph } from '@/components/ui/glyph-icons'
import { cn } from '@/shared/lib/utils'

export function ScrambleButton({ onScramble, className }: { onScramble: () => void; className?: string }) {
  const t = useTranslations('Index.ProfileStyle')

  return (
    <Button type="button" variant="outline" onClick={onScramble} className={cn('h-11 gap-2', className)}>
      <ShuffleGlyph className="size-4" />
      {t('scramble')}
    </Button>
  )
}
