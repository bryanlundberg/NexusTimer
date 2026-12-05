'use client'

import { useTranslations } from 'next-intl'
import { MessagesGlyph } from '@/components/ui/glyph-icons'
import { useActiveChatStore } from '@/features/chat/model/active-chat-store'
import { ChatEmptyState } from '@/widgets/chat/ui/ChatEmptyState'
import { ConversationView } from '@/widgets/chat/ui/ConversationView'

export default function MessagesPage() {
  const t = useTranslations('Index.ChatPage')
  const activeChatId = useActiveChatStore((state) => state.activeChatId)

  if (!activeChatId) {
    return <ChatEmptyState icon={MessagesGlyph} title={t('select')} description={t('select-hint')} />
  }

  return <ConversationView key={activeChatId} chatId={activeChatId} />
}
