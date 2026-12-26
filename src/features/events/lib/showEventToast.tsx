import type { ReactNode } from 'react'
import { toast } from 'sonner'
import { EventToast } from '@/features/events/ui/EventToast'

type ShowEventToastOptions = {
  icon: ReactNode
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function showEventToast({ onAction, ...options }: ShowEventToastOptions) {
  toast.custom(
    (id) => (
      <EventToast
        {...options}
        onAction={
          onAction
            ? () => {
                toast.dismiss(id)
                onAction()
              }
            : undefined
        }
      />
    ),
    { duration: 6000 }
  )
}
