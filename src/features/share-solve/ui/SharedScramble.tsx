'use client'

import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { CopyGlyph } from '@/components/ui/glyph-icons'

export default function SharedScramble({ scramble }: { scramble: string }) {
  const t = useTranslations('Index')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(scramble)
      toast.success(t('SharedSolves.scramble-copied'))
    } catch {
      toast.error(t('SharedSolves.errors.generic'))
    }
  }

  return (
    <section className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">{t('leaderboard-solve-details.scramble')}</h2>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t('SharedSolves.copy-scramble')}
          onClick={copy}
          className="-mr-2.5 size-11"
        >
          <CopyGlyph className="size-5" />
        </Button>
      </div>
      <p className="font-mono text-lg leading-relaxed break-words select-all">{scramble}</p>
    </section>
  )
}
