'use client'

import { ExternalGlyph } from '@/components/ui/glyph-icons'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { triggerHaptic } from '@/shared/model/useHaptics'
import type { SidebarNavItem } from '@/widgets/sidebar/model/useSidebarNav'

type Props = {
  item: SidebarNavItem
  active: boolean
  onSelect: () => void
}

export function MobileMoreMenuItem({ item, active, onSelect }: Props) {
  return (
    <Link
      href={item.url}
      {...(item.external && { target: '_blank', rel: 'noreferrer' })}
      onClick={() => {
        triggerHaptic()
        onSelect()
      }}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative flex min-h-24 w-full min-w-0 flex-col items-center justify-center gap-2 border px-1.5 py-3 text-center outline-none transition-transform active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring/60',
        active
          ? 'border-foreground/60 bg-foreground/15 text-foreground'
          : 'border-border/60 bg-foreground/5 text-foreground active:bg-foreground/10'
      )}
    >
      <item.icon className="size-7" aria-hidden="true" />
      <span className="max-w-full text-[13px] leading-tight font-medium text-balance break-words">{item.title}</span>
      {item.external && <ExternalGlyph className="absolute top-2 left-2 size-4" aria-hidden />}
      {item.badge && (
        <span className="absolute top-2 right-2 bg-cube-red px-1.5 py-0.5 text-[11px] leading-none font-semibold text-white tabular-nums">
          {item.badge}
        </span>
      )}
    </Link>
  )
}
