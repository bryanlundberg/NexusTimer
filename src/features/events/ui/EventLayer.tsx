'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { useActiveEvent } from '@/features/events/model/useActiveEvent'
import { useEventModalStore } from '@/features/events/model/useEventModalStore'
import { EventReminder } from '@/features/events/ui/EventReminder'

const EventModal = dynamic(() => import('@/features/events/ui/EventModal').then((m) => m.EventModal), { ssr: false })

export function EventLayer() {
  const { event } = useActiveEvent()
  const isOpen = useEventModalStore((store) => store.isOpen)
  const [hasOpened, setHasOpened] = useState(false)

  useEffect(() => {
    if (isOpen) setHasOpened(true)
  }, [isOpen])

  if (!event) return null

  return (
    <>
      <EventReminder />
      {(isOpen || hasOpened) && <EventModal />}
    </>
  )
}
