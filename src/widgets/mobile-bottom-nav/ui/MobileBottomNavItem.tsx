'use client'

import { Link } from '@/shared/config/i18n/navigation'
import { type ElementType } from 'react'
import { triggerHaptic } from '@/shared/model/useHaptics'
import { LinkPendingHint } from '@/shared/ui/link-pending-hint/LinkPendingHint'
import { MobileBottomNavTab } from '@/widgets/mobile-bottom-nav/ui/MobileBottomNavTab'

type Props = {
  url: string
  icon: ElementType
  label: string
  active: boolean
}

export function MobileBottomNavItem({ url, icon, label, active }: Props) {
  return (
    <Link
      href={url}
      onClick={() => triggerHaptic()}
      aria-current={active ? 'page' : undefined}
      className="relative flex h-full w-full items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
    >
      <LinkPendingHint className="-top-px left-1/2 h-0.5 w-8 -translate-x-1/2 rounded-full bg-foreground" />
      <MobileBottomNavTab icon={icon} label={label} active={active} />
    </Link>
  )
}
