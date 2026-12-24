'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { MoreNavIcon } from '@/components/ui/nav-icons-solid'
import { cn } from '@/shared/lib/utils'
import { useBackDismiss } from '@/shared/model/useBackDismiss'
import { triggerHaptic } from '@/shared/model/useHaptics'
import { useMoreNavItems } from '@/widgets/mobile-bottom-nav/model/useMoreNavItems'
import { useMoreUser } from '@/widgets/mobile-bottom-nav/model/useMoreUser'
import { MobileBottomNavTab } from '@/widgets/mobile-bottom-nav/ui/MobileBottomNavTab'
import { MobileMoreAccount } from '@/widgets/mobile-bottom-nav/ui/MobileMoreAccount'
import { MobileMoreHome } from '@/widgets/mobile-bottom-nav/ui/MobileMoreHome'

const PANE =
  'min-w-0 transition-[translate,opacity] duration-200 ease-out [grid-area:1/1] motion-reduce:transition-none'
const HIDDEN_PANE = 'invisible opacity-0 transition-[translate,opacity,visibility]'

export function MobileMoreMenu({ onInstall }: { onInstall?: () => void }) {
  const t = useTranslations('Index.NavMain')
  const [open, setOpen] = useState(false)
  const [isAccountOpen, setAccountOpen] = useState(false)
  const accountRef = useRef<HTMLButtonElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)
  const wasAccountOpen = useRef(false)
  const { items, activeUrl, hasBadge } = useMoreNavItems()
  const { user, isLoading } = useMoreUser()

  const toggle = (next: boolean) => {
    if (next) setAccountOpen(false)
    setOpen(next)
  }

  useBackDismiss({ open: open && isAccountOpen, onOpenChange: setAccountOpen })

  useEffect(() => {
    if (!open) return
    if (isAccountOpen) backRef.current?.focus({ preventScroll: true })
    else if (wasAccountOpen.current) accountRef.current?.focus({ preventScroll: true })
    wasAccountOpen.current = isAccountOpen
  }, [open, isAccountOpen])

  return (
    <Dialog open={open} onOpenChange={toggle}>
      <DialogTrigger asChild>
        <button
          type="button"
          onClick={() => triggerHaptic()}
          className="relative flex h-full w-full items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        >
          <MobileBottomNavTab icon={MoreNavIcon} label={t('more')} active={activeUrl !== null} hasBadge={hasBadge} />
        </button>
      </DialogTrigger>
      <DialogContent className="p-0">
        <DialogTitle className="sr-only">{t('more')}</DialogTitle>
        <DialogDescription className="sr-only" />
        <div className="grid overflow-x-clip">
          <div inert={isAccountOpen} className={cn(PANE, isAccountOpen && [HIDDEN_PANE, '-translate-x-8'])}>
            <MobileMoreHome
              user={user}
              isLoadingUser={isLoading}
              items={items}
              activeUrl={activeUrl}
              onOpenAccount={() => setAccountOpen(true)}
              onInstall={onInstall}
              onClose={() => setOpen(false)}
              accountRef={accountRef}
            />
          </div>
          {user && (
            <div inert={!isAccountOpen} className={cn(PANE, !isAccountOpen && [HIDDEN_PANE, 'translate-x-8'])}>
              <MobileMoreAccount user={user} onBack={() => setAccountOpen(false)} backRef={backRef} />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
