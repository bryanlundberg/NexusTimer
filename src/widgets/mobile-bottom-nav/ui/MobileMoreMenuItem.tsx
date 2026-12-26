'use client'

import { ExternalGlyph } from '@/components/ui/glyph-icons'
import { Link } from '@/shared/config/i18n/navigation'
import { triggerHaptic } from '@/shared/model/useHaptics'
import { MORE_TILE_LABEL, moreTile } from '@/widgets/mobile-bottom-nav/ui/more-tile'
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
      className={moreTile(active)}
    >
      <item.icon className="size-7" aria-hidden="true" />
      <span className={MORE_TILE_LABEL}>{item.title}</span>
      {item.external && <ExternalGlyph className="absolute top-2 left-2 size-4" aria-hidden />}
      {item.badge && (
        <span className="absolute top-2 right-2 bg-cube-red px-1.5 py-0.5 text-[11px] leading-none font-semibold text-white tabular-nums">
          {item.badge}
        </span>
      )}
    </Link>
  )
}
