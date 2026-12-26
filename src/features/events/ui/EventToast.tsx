import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'

type EventToastProps = {
  icon: ReactNode
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}

export function EventToast({ icon, title, description, actionLabel, onAction }: EventToastProps) {
  return (
    <div className="toast-panel flex w-[356px] max-w-[calc(100vw-2rem)] items-center gap-3 border bg-popover px-3 py-2.5 text-popover-foreground">
      <div className="size-10 shrink-0">{icon}</div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-semibold">{title}</span>
        <span className="truncate text-xs text-muted-foreground">{description}</span>
      </div>
      {actionLabel && onAction && (
        <Button type="button" size="sm" variant="outline" onClick={onAction} className="shrink-0">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
