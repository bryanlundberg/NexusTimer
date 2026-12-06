'use client'

import { useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { eventDayKey } from '@nexustimer/contracts'
import { TimerStatus } from '@/features/timer/model/enums'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { eventNow } from '@/features/events/lib/eventNow'
import { showEventToast } from '@/features/events/lib/showEventToast'
import { useEventModalStore } from '@/features/events/model/useEventModalStore'
import { useEventStatus } from '@/features/events/model/useEventStatus'

const reminderKey = (eventId: string) => `nx-event-reminder:${eventId}`

export function EventReminder() {
  const t = useTranslations('Index.Events')
  const { event, status } = useEventStatus()
  const isIdle = useTimerStore((store) => !store.isSolving && store.timerStatus === TimerStatus.IDLE)
  const ready = Boolean(event && status && !status.claimedToday && !status.badgeGranted)

  useEffect(() => {
    if (!event || !ready || !isIdle || useEventModalStore.getState().isOpen) return

    const today = eventDayKey(eventNow())
    try {
      if (localStorage.getItem(reminderKey(event.id)) === today) return
      localStorage.setItem(reminderKey(event.id), today)
    } catch {
      return
    }

    showEventToast({
      icon: `badge-${event.badgeKey}.svg`,
      title: t('reminder'),
      description: t(`${event.id}.name`),
      actionLabel: t('open'),
      onAction: () => useEventModalStore.getState().open()
    })
  }, [event, ready, isIdle, t])

  return null
}
