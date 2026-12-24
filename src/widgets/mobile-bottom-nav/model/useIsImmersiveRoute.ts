'use client'

import { usePathname } from '@/shared/config/i18n/navigation'
import { useActiveChatStore } from '@/features/chat/model/active-chat-store'
import { isMessagesRoute } from '@/features/chat/model/useOpenChat'

const ROOM_ROUTE = /^\/free-play\/[^/]+/

export function useIsImmersiveRoute() {
  const pathname = usePathname() ?? ''
  const hasOpenChat = useActiveChatStore((state) => state.activeChatId !== null)

  return ROOM_ROUTE.test(pathname) || (hasOpenChat && isMessagesRoute(pathname))
}
