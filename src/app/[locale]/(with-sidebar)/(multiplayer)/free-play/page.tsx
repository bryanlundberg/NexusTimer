'use client'
import dynamic from 'next/dynamic'
import * as React from 'react'
import { Button } from '@/components/ui/button'
import { useRoomLobby } from '@/features/free-play/model/useRoomLobby'
import { ScrollArea } from '@/components/ui/scroll-area'
import FreePlayHeader from '@/widgets/navigation-header/ui/FreePlayHeader'
const CreateRoomModal = dynamic(() => import('@/features/free-play/ui/create-room-modal'))
const JoinPrivateRoomModal = dynamic(() => import('@/features/free-play/ui/join-private-room-modal'))
import RoomCard from '@/features/free-play/ui/room-card'
import HowToPlay from '@/features/free-play/ui/how-to-play'
import EmptyLobby from '@/features/free-play/ui/empty-lobby'
import RoomsSkeleton from '@/features/free-play/ui/rooms-skeleton'
import SignInToPlay from '@/features/free-play/ui/sign-in-to-play'
import { useTranslations } from 'next-intl'
import { PlusGlyph } from '@/components/ui/glyph-icons'
import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import { useSession } from '@/shared/model/useSession'
import { useRouter } from '@/shared/config/i18n/navigation'
import useAlert from '@/shared/model/useAlert'
import { PageHeader } from '@/shared/ui/page-header/PageHeader'
import type { FreePlayEvent, RoomSummary } from '@nexustimer/contracts'

export default function FreePlayPage() {
  const t = useTranslations('Multiplayer')
  const tAuth = useTranslations('Index.Auth')
  const { rooms, isLoading } = useRoomLobby()
  const open = useOverlayStore((store) => store.open)
  const { status } = useSession()
  const router = useRouter()
  const alert = useAlert()

  const ensureAccount = async () => {
    if (status !== 'unauthenticated') return true
    const goToSignIn = await alert({
      title: t('account-required'),
      subtitle: t('account-required-description'),
      confirmText: tAuth('sign-in')
    })
    if (goToSignIn) router.push('/sign-in')
    return false
  }

  const handleCreateRoom = async (event?: FreePlayEvent) => {
    if (!(await ensureAccount())) return
    open({ id: 'create-room', component: <CreateRoomModal initialEvent={event} /> })
  }

  const handleJoinPrivate = async (room: RoomSummary) => {
    if (!(await ensureAccount())) return
    open({
      id: 'join-private-room',
      component: <JoinPrivateRoomModal room={{ roomId: room.roomId, name: room.name }} />
    })
  }

  return (
    <ScrollArea className="overflow-auto h-dvh" overscrollStretch>
      <FreePlayHeader />

      <div className="mx-auto max-w-4xl px-4 py-6 md:py-8">
        <PageHeader
          title={t('title')}
          description={t('description')}
          className="mb-4"
          meta={
            rooms.length > 0 && (
              <span className="inline-flex items-center gap-2 text-sm tabular-nums">
                <span aria-hidden className="size-2 rounded-full bg-success" />
                {t('active-rooms-count', { count: rooms.length })}
              </span>
            )
          }
          actions={
            status !== 'unauthenticated' && (
              <Button
                className="h-12 w-full gap-2 text-base sm:h-10 sm:w-auto sm:text-sm"
                onClick={() => handleCreateRoom()}
              >
                <PlusGlyph className="size-4" />
                {t('new-room')}
              </Button>
            )
          }
        />

        {status === 'unauthenticated' ? (
          <SignInToPlay />
        ) : isLoading ? (
          <RoomsSkeleton />
        ) : rooms.length > 0 ? (
          <ul aria-label={t('available-rooms')} className="divide-y divide-border/50">
            {rooms.map((room) => (
              <li key={room.roomId}>
                <RoomCard room={room} onJoinPrivate={room.private ? () => handleJoinPrivate(room) : undefined} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyLobby onPickEvent={handleCreateRoom} />
        )}

        <HowToPlay />
      </div>
    </ScrollArea>
  )
}
