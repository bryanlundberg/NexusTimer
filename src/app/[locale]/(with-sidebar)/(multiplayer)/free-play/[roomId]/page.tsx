'use client'
import * as React from 'react'
import { useEffect, useMemo, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import type { RoomPhase } from '@/features/free-play-room/model/room-state'
import { toPresence } from '@/features/free-play-room/model/room-view'
import { useRoomChatMessages } from '@/features/free-play-room/model/useRoomChatMessages'
import { useRoomSession } from '@/features/free-play-room/model/useRoomSession'
import { useRoomStore } from '@/features/free-play-room/model/useRoomStore'
import InspectionToggleButton from '@/features/free-play-room/ui/inspection-toggle-button'
import LivePlayersPanel from '@/features/free-play-room/ui/live-players-panel'
import ModeDropdown from '@/features/free-play-room/ui/mode-dropdown'
import ResultsTab from '@/features/free-play-room/ui/results-tab'
import RoomChatPanel from '@/features/free-play-room/ui/room-chat-panel'
import RoomCodeGate from '@/features/free-play-room/ui/room-code-gate'
import RoomConnecting from '@/features/free-play-room/ui/room-connecting'
import RoomHeader from '@/features/free-play-room/ui/room-header'
import RoomPlayersStrip from '@/features/free-play-room/ui/room-players-strip'
import RoomTabBar, { type RoomTab } from '@/features/free-play-room/ui/room-tab-bar'
import RoomTakenOver from '@/features/free-play-room/ui/room-taken-over'
import RoundCountdown from '@/features/free-play-room/ui/round-countdown'
import TimerTab from '@/features/free-play-room/ui/timer-tab'
import { TimerStatus } from '@/features/timer/model/enums'
import { useRouter } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import useAlert from '@/shared/model/useAlert'
import { useRouteSegment } from '@/shared/model/useRouteSegment'
import { useScreenWakeLock } from '@/shared/model/useScreenWakeLock'
import { useSession } from '@/shared/model/useSession'

const LEAVING_PHASES: Partial<Record<RoomPhase, string>> = {
  'not-found': 'room-not-found',
  kicked: 'kicked',
  banned: 'kicked',
  closed: 'room-closed',
  full: 'room-full',
  'upgrade-required': 'update-required'
}

const GATE_PHASES: RoomPhase[] = ['code-required', 'wrong-code', 'too-many-attempts']

export default function FreePlayRoomPage() {
  const t = useTranslations('Multiplayer')
  const roomId = useRouteSegment('/free-play') || null
  const { data: session } = useSession()
  const userId = session?.user?.id
  const router = useRouter()
  const alert = useAlert()
  const { join } = useRoomSession(roomId, Boolean(userId))

  const phase = useRoomStore((state) => state.phase)
  const joinedWithCode = useRoomStore((state) => state.joinedWithCode)
  const room = useRoomStore((state) => state.room)

  const reset = useTimerStore((state) => state.reset)
  const setSolvingTime = useTimerStore((state) => state.setSolvingTime)
  const isSolving = useTimerStore((state) => state.isSolving)
  const timerStatus = useTimerStore((state) => state.timerStatus)
  const timerMode = useTimerStore((state) => state.timerMode)
  const setTimerMode = useTimerStore((state) => state.setTimerMode)

  useScreenWakeLock(isSolving || timerStatus === TimerStatus.INSPECTING)

  const { unread: unreadChat } = useRoomChatMessages(userId)
  const players = useMemo(() => toPresence(room), [room])
  const leaderId = room?.leaderId ?? null

  useEffect(() => {
    if (session === undefined) return
    if (!session) {
      alert({
        title: t('account-required'),
        subtitle: t('account-required-description'),
        confirmText: 'OK',
        hideCancel: true
      }).then(() => {
        router.push('/free-play')
      })
    }
  }, [session])

  useEffect(() => {
    const message = LEAVING_PHASES[phase]
    if (!message) return
    toast.error(t(message))
    router.push('/free-play')
  }, [phase])

  const previousLeader = useRef<string | null>(null)
  useEffect(() => {
    if (leaderId && previousLeader.current && leaderId !== previousLeader.current && leaderId === userId) {
      toast.success(t('now-leader'))
    }
    previousLeader.current = leaderId
  }, [leaderId, userId])

  useEffect(
    () => () => {
      setSolvingTime(0)
      reset()
    },
    [roomId]
  )

  const [currentTab, setCurrentTab] = React.useState<RoomTab>('timer')
  const [inspectionEnabled, setInspectionEnabled] = React.useState(false)

  const handleInvite = async () => {
    const shareData = {
      title: 'Nexus Timer',
      text: t('share-room-text'),
      url: window.location.href
    }

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData)
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error('Error sharing:', err)
        }
      }
    } else {
      navigator.clipboard.writeText(window.location.href).then(() => {
        toast.success(t('invite-link-copied'))
      })
    }
  }

  if (GATE_PHASES.includes(phase) || (phase === 'joining' && joinedWithCode)) {
    return (
      <RoomCodeGate
        error={
          phase === 'wrong-code'
            ? t('join-private-room.wrong-code')
            : phase === 'too-many-attempts'
              ? t('too-many-attempts')
              : null
        }
        submitting={phase === 'joining'}
        onSubmit={(code) => join(code)}
        onCancel={() => router.push('/free-play')}
      />
    )
  }

  if (phase === 'replaced' || phase === 'moved') {
    return (
      <RoomTakenOver
        movedToAnotherRoom={phase === 'moved'}
        onPlayHere={() => join()}
        onLeave={() => router.push('/free-play')}
      />
    )
  }

  if (phase !== 'joined' || !room || !userId) {
    return <RoomConnecting />
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <RoomHeader room={room} players={players} selfId={userId} onInvite={handleInvite} />
      <RoundCountdown>
        {currentTab !== 'results' && (
          <div
            className={cn(
              'flex min-w-0 items-center',
              isSolving && 'invisible',
              currentTab === 'chat' && 'max-lg:hidden'
            )}
          >
            <InspectionToggleButton
              enabled={inspectionEnabled}
              onToggle={() => setInspectionEnabled((enabled) => !enabled)}
            />
            <ModeDropdown value={timerMode} onChange={setTimerMode} />
          </div>
        )}
      </RoundCountdown>

      <div className="flex min-h-0 flex-1">
        <div className="flex min-w-0 flex-1 flex-col">
          <div
            className={cn(
              'flex min-h-0 flex-1 flex-col',
              currentTab !== 'timer' && 'hidden',
              currentTab === 'chat' && 'lg:flex'
            )}
          >
            <RoomPlayersStrip
              selfId={userId}
              onInvite={handleInvite}
              className="lg:hidden [@media(max-height:480px)]:hidden"
            />
            <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto">
              <TimerTab
                event={room.event}
                inspectionEnabled={inspectionEnabled}
                onInspectionChange={setInspectionEnabled}
              />
            </div>
          </div>
          <div
            className={cn(
              'scrollbar-hide @container min-h-0 flex-1 overflow-y-auto',
              currentTab !== 'results' && 'hidden'
            )}
          >
            <ResultsTab />
          </div>
          <div className={cn('min-h-0 flex-1 p-3 lg:hidden', currentTab !== 'chat' && 'hidden')}>
            <RoomChatPanel selfId={userId} className="h-full" />
          </div>
          <RoomTabBar value={currentTab} onChange={setCurrentTab} unreadChat={unreadChat} />
        </div>

        <aside className="hidden w-72 shrink-0 flex-col gap-3 border-l border-border/60 p-4 lg:flex">
          <div className="scrollbar-hide max-h-[50%] shrink-0 overflow-y-auto">
            <LivePlayersPanel selfId={userId} />
          </div>
          <RoomChatPanel selfId={userId} className="flex-1 border-t border-border/60 pt-3" />
        </aside>
      </div>
    </div>
  )
}
