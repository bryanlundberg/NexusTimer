'use client'

import dynamic from 'next/dynamic'

export const LazyEventMedal = dynamic(
  () => import('@/features/events/ui/EventMedal').then(({ EventMedal }) => EventMedal).catch(() => () => null),
  { ssr: false }
)
