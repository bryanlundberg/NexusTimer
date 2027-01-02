'use client'

import { useTranslations } from 'next-intl'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { cn } from '@/shared/lib/utils'
import { PLATFORM_ROUTES } from '@/widgets/mobile-bottom-nav/model/platform-routes'
import { usePlatformRouteMatch } from '@/widgets/mobile-bottom-nav/model/use-platform-route-match'
import { useIsImmersiveRoute } from '@/widgets/mobile-bottom-nav/model/useIsImmersiveRoute'
import { MobileBottomNavItem } from '@/widgets/mobile-bottom-nav/ui/MobileBottomNavItem'
import { MobileMoreMenu } from '@/widgets/mobile-bottom-nav/ui/MobileMoreMenu'
import { usePwaInstall } from '@/shared/model/usePwaInstall'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { TimerStatus } from '@/features/timer/model/enums'
import { useFocusModeStore } from '@/features/focus-mode/model/useFocusModeStore'

export function MobileBottomNav() {
  const t = useTranslations('Index.NavMain')
  const { isActive } = usePlatformRouteMatch()
  const isImmersive = useIsImmersiveRoute()
  const isSolving = useTimerStore((store) => store.isSolving)
  const timerStatus = useTimerStore((store) => store.timerStatus)
  const isFocusMode = useFocusModeStore((store) => store.isFocusMode)
  const { isInstallable, install } = usePwaInstall()

  if (isImmersive || isFocusMode) return null

  const isHidden = isSolving || timerStatus !== TimerStatus.IDLE

  return (
    <AnimatePresence initial={false}>
      {!isHidden && (
        <motion.nav
          key="mobile-bottom-nav"
          data-app-bar
          aria-label={t('platform')}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className={cn(
            'relative z-10 mt-auto shrink-0 overflow-hidden md:hidden',
            'border-t glass-95 backdrop-blur supports-[backdrop-filter]:glass-80',
            'pb-[env(safe-area-inset-bottom)]'
          )}
        >
          <LayoutGroup>
            <ul className="grid grid-cols-5">
              {PLATFORM_ROUTES.map((route) => (
                <li key={route.url} className="flex w-full">
                  <MobileBottomNavItem
                    url={route.url}
                    icon={route.icon}
                    label={t(route.translationKey)}
                    active={isActive(route.url)}
                  />
                </li>
              ))}
              <li className="flex w-full">
                <MobileMoreMenu onInstall={isInstallable ? install : undefined} />
              </li>
            </ul>
          </LayoutGroup>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}
