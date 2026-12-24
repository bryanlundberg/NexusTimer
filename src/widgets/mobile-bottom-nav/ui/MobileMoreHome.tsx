import type { Ref } from 'react'
import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/ui/button'
import { EnterGlyph } from '@/components/ui/glyph-icons'
import { FeedbackNavIcon, InstallNavIcon } from '@/components/ui/nav-icons-solid'
import { Skeleton } from '@/components/ui/skeleton'
import { useActiveEvent } from '@/features/events/model/useActiveEvent'
import { EventSidebarPreview } from '@/features/events/ui/EventSidebarPreview'
import FeedbackModal from '@/features/feedback/ui/FeedbackModal'
import { SmartCubeIndicator } from '@/features/smart-cube/ui/SmartCubeIndicator'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import type { useMoreNavItems } from '@/widgets/mobile-bottom-nav/model/useMoreNavItems'
import type { MoreUser } from '@/widgets/mobile-bottom-nav/model/useMoreUser'
import { MobileMoreAccountRow } from '@/widgets/mobile-bottom-nav/ui/MobileMoreAccountRow'
import { MobileMoreAction } from '@/widgets/mobile-bottom-nav/ui/MobileMoreAction'
import { MobileMoreLinks } from '@/widgets/mobile-bottom-nav/ui/MobileMoreLinks'
import { MobileMoreMenuItem } from '@/widgets/mobile-bottom-nav/ui/MobileMoreMenuItem'
import { SidebarActivity } from '@/widgets/sidebar/ui/sidebar-activity'

interface MobileMoreHomeProps extends Pick<ReturnType<typeof useMoreNavItems>, 'items' | 'activeUrl'> {
  user: MoreUser | null
  isLoadingUser: boolean
  onOpenAccount: () => void
  onInstall?: () => void
  onClose: () => void
  accountRef: Ref<HTMLButtonElement>
}

export function MobileMoreHome({
  user,
  isLoadingUser,
  items,
  activeUrl,
  onOpenAccount,
  onInstall,
  onClose,
  accountRef
}: MobileMoreHomeProps) {
  const t = useTranslations('Index')
  const { event } = useActiveEvent()
  const openOverlay = useOverlayStore((store) => store.open)

  const openFeedback = () => {
    onClose()
    openOverlay({ id: 'feedback', component: <FeedbackModal /> })
  }

  return (
    <div className="flex flex-col gap-2 p-3">
      {isLoadingUser ? (
        <Skeleton className="h-16 w-full" />
      ) : user ? (
        <MobileMoreAccountRow ref={accountRef} user={user} onOpen={onOpenAccount} />
      ) : (
        <Link
          href="/sign-in"
          prefetch={false}
          onClick={onClose}
          className={cn(buttonVariants({ size: 'lg' }), 'h-12 w-full text-base')}
        >
          <EnterGlyph className="size-5" />
          {t('Auth.sign-in')}
        </Link>
      )}

      <SmartCubeIndicator />
      {event ? <EventSidebarPreview onOpen={onClose} /> : <SidebarActivity />}

      <ul className="grid grid-cols-3 gap-2">
        {items.map((item) => (
          <li key={item.url} className="flex min-w-0">
            <MobileMoreMenuItem item={item} active={item.url === activeUrl} onSelect={onClose} />
          </li>
        ))}
        {user && (
          <li className="flex min-w-0">
            <MobileMoreAction icon={FeedbackNavIcon} label={t('CoreHeader.give-feedback')} onClick={openFeedback} />
          </li>
        )}
        {onInstall && (
          <li className="flex min-w-0">
            <MobileMoreAction icon={InstallNavIcon} label={t('NavMain.install-app')} onClick={onInstall} />
          </li>
        )}
      </ul>

      <MobileMoreLinks />
    </div>
  )
}
