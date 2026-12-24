'use client'

import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/ui/button'
import { ArrowLeftGlyph } from '@/components/ui/glyph-icons'
import { Link } from '@/shared/config/i18n/navigation'
import { stepsToPreviousPage } from '@/shared/lib/stepsToPreviousPage'
import { cn } from '@/shared/lib/utils'

interface BackButtonProps {
  href: string
  className?: string
}

export function BackButton({ href, className }: BackButtonProps) {
  const t = useTranslations('Index.Inputs')

  return (
    <Link
      href={href}
      aria-label={t('back')}
      className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'size-11', className)}
      onClick={(event) => {
        const steps = stepsToPreviousPage()
        if (steps === null) return
        event.preventDefault()
        window.history.go(steps)
      }}
    >
      <ArrowLeftGlyph className="size-5" />
    </Link>
  )
}
