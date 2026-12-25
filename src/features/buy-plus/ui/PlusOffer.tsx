import type { ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/shared/config/i18n/navigation'

const link = (href: string) =>
  function legalLink(chunks: ReactNode) {
    return (
      <Link href={href} target="_blank" className="underline underline-offset-2 hover:text-foreground">
        {chunks}
      </Link>
    )
  }

const LEGAL_LINKS = { terms: link('/terms-of-service'), refund: link('/refund-policy') }

export function PlusOffer() {
  const t = useTranslations('Index.Plus')

  return (
    <p className="text-sm text-pretty text-muted-foreground">
      {t('offer')} {t.rich('legal', LEGAL_LINKS)}
    </p>
  )
}
