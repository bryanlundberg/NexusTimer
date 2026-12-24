import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import NewBadge from './NewBadge'

export type FooterLink = { href: string; label: string; external?: boolean; locale?: string; badge?: string }

export default function FooterAnchor({ link, className }: { link: FooterLink; className: string }) {
  if (link.href.startsWith('mailto:')) {
    return (
      <a href={link.href} className={className}>
        {link.label}
      </a>
    )
  }

  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noreferrer" className={cn(className, link.badge && 'whitespace-nowrap')}>
        {link.label}
        {link.badge ? (
          <span className="ml-1.5 inline-flex align-middle">
            <NewBadge label={link.badge} />
          </span>
        ) : null}
      </a>
    )
  }

  return (
    <Link href={link.href} locale={link.locale} hrefLang={link.locale} className={className}>
      {link.label}
    </Link>
  )
}
