'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { Link } from '@/shared/config/i18n/navigation'
import { PencilGlyph } from '@/components/ui/glyph-icons'
import { Button, buttonVariants } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import SearchInput from '@/shared/ui/search-input/SearchInput'
import { matchesUser, sortByPresence } from '@/entities/friendship/lib/friendList'
import { useFriends } from '@/entities/friendship/model/useFriends'
import { ChatAvatar } from '@/entities/chat/ui/ChatAvatar'
import { useOpenChat } from '@/features/chat/model/useOpenChat'
import { usePresenceOf } from '@/features/presence/model/usePresenceOf'
import { PresenceDot } from '@/features/presence/ui/PresenceDot'

export function NewMessageDialog({ showLabel = false }: { showLabel?: boolean }) {
  const t = useTranslations('Index.ChatPage')
  const tFriends = useTranslations('Index.FriendsPage')
  const tInputs = useTranslations('Index.Inputs')
  const { data } = useFriends()
  const { openChatWith } = useOpenChat()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)

  const friends = data?.friends ?? []
  const presenceOf = usePresenceOf(open ? friends.map(({ user }) => user._id) : [])
  const visible = sortByPresence(friends, presenceOf).filter(({ user }) => matchesUser(user, query))

  const start = async (userId: string) => {
    if (busy) return
    setBusy(true)
    try {
      await openChatWith(userId)
      setOpen(false)
    } catch {
      toast.error(t('action-failed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Button
        size={showLabel ? 'lg' : 'icon'}
        className={showLabel ? undefined : 'pointer-coarse:size-11'}
        aria-label={t('new-message')}
        title={t('new-message')}
        onClick={() => {
          setQuery('')
          setOpen(true)
        }}
      >
        <PencilGlyph className="size-5" />
        {showLabel && t('new-message')}
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          aria-describedby={undefined}
          className="flex max-h-[80dvh] flex-col gap-4 overflow-hidden sm:max-w-md"
        >
          <DialogTitle className="text-xl">{t('new-message')}</DialogTitle>

          {friends.length > 0 ? (
            <div className="flex shrink-0">
              <SearchInput value={query} onChange={setQuery} />
            </div>
          ) : (
            <div className="flex flex-col items-start gap-4">
              <p className="text-base">{tFriends('empty')}</p>
              <Link href="/people" className={buttonVariants({ size: 'lg' })}>
                {tFriends('find-cubers')}
              </Link>
            </div>
          )}
          {friends.length > 0 && visible.length === 0 && <p className="text-base">{tInputs('no-results')}</p>}

          <ul className="-mx-6 scrollbar-hide min-h-0 divide-y divide-border/60 overflow-y-auto">
            {visible.map(({ user }) => (
              <li key={user._id}>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void start(user._id)}
                  className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-6 py-2 text-left outline-none transition-colors hover:bg-foreground/5 focus-visible:bg-foreground/10 active:bg-foreground/10 disabled:opacity-60"
                >
                  <span className="relative shrink-0">
                    <ChatAvatar peer={user} className="size-11" />
                    <span className="absolute -right-0.5 -bottom-0.5 rounded-full bg-background p-px">
                      <PresenceDot state={presenceOf(user._id)} className="size-2.5" />
                    </span>
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-base font-semibold">{user.name}</span>
                    <span className="truncate text-[13px] text-muted-foreground">@{user.username}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  )
}
