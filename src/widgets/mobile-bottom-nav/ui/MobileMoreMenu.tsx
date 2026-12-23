'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { MoreNavIcon } from '@/components/ui/nav-icons-solid'
import { triggerHaptic } from '@/shared/model/useHaptics'
import { useMoreNavItems } from '@/widgets/mobile-bottom-nav/model/useMoreNavItems'
import { MobileBottomNavTab } from '@/widgets/mobile-bottom-nav/ui/MobileBottomNavTab'
import { MobileMoreMenuItem } from '@/widgets/mobile-bottom-nav/ui/MobileMoreMenuItem'

export function MobileMoreMenu() {
  const t = useTranslations('Index.NavMain')
  const [open, setOpen] = useState(false)
  const { items, activeUrl, hasBadge } = useMoreNavItems()

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          onClick={() => triggerHaptic()}
          className="relative flex h-full w-full items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <MobileBottomNavTab icon={MoreNavIcon} label={t('more')} active={activeUrl !== null} hasBadge={hasBadge} />
        </button>
      </DialogTrigger>
      <DialogContent className="p-3 pt-3">
        <DialogTitle className="sr-only">{t('more')}</DialogTitle>
        <DialogDescription className="sr-only" />
        <ul className="grid grid-cols-3 gap-2">
          {items.map((item) => (
            <li key={item.url} className="flex min-w-0">
              <MobileMoreMenuItem item={item} active={item.url === activeUrl} onSelect={() => setOpen(false)} />
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
