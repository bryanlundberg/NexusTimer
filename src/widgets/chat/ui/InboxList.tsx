'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useSession } from '@/shared/model/useSession'
import { cn } from '@/shared/lib/utils'
import LoadError from '@/shared/ui/load-error/LoadError'
import SearchInput from '@/shared/ui/search-input/SearchInput'
import { InboxListSkeleton } from '@/shared/ui/skeletons/chat-skeleton'
import { matchesUser } from '@/entities/friendship/lib/friendList'
import { useInbox } from '@/entities/chat/model/useInbox'
import { useActiveChatStore } from '@/features/chat/model/active-chat-store'
import { useTypingChats } from '@/features/chat/model/typing-store'
import { ChatEmptyState } from '@/widgets/chat/ui/ChatEmptyState'
import { NewMessageDialog } from '@/widgets/chat/ui/NewMessageDialog'
import { ThreadPreview } from '@/widgets/chat/ui/ThreadPreview'

export function InboxList({ activeChatId }: { activeChatId: string | null }) {
  const t = useTranslations('Index.ChatPage')
  const tInputs = useTranslations('Index.Inputs')
  const { data: session } = useSession()
  const { data, isError, mutate } = useInbox()
  const setActiveChat = useActiveChatStore((state) => state.setActiveChat)
  const [query, setQuery] = useState('')

  const typingChats = useTypingChats()

  if (!data) return isError ? <LoadError onRetry={() => void mutate()} /> : <InboxListSkeleton />

  if (data.threads.length === 0) {
    return <ChatEmptyState title={t('empty')} description={t('empty-hint')} action={<NewMessageDialog showLabel />} />
  }

  const threads = data.threads.filter((thread) => matchesUser(thread.user, query))

  return (
    <>
      <div className="flex shrink-0 items-center gap-2 border-b border-border/60 p-3">
        <SearchInput value={query} onChange={setQuery} />
        <NewMessageDialog />
      </div>

      <div aria-label={t('title')} className="min-h-0 flex-1 divide-y divide-border/60 overflow-y-auto">
        {threads.length === 0 && <p className="p-4 text-base">{tInputs('no-results')}</p>}
        {threads.map((thread) => {
          const isActive = thread._id === activeChatId

          return (
            <button
              key={thread._id}
              type="button"
              onClick={() => setActiveChat(thread._id)}
              aria-current={isActive || undefined}
              className={cn(
                'flex min-h-19 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left outline-none transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-foreground/10 md:px-3',
                isActive && 'bg-foreground/10 hover:bg-foreground/10'
              )}
            >
              <ThreadPreview thread={thread} myId={session?.user?.id} isTyping={typingChats.has(thread._id)} />
            </button>
          )
        })}
      </div>
    </>
  )
}
