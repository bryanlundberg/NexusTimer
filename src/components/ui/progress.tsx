import * as React from 'react'

import { cn } from '@/shared/lib/utils'

type ProgressProps = React.ComponentProps<'div'> & {
  value?: number | null
  max?: number
}

function Progress({ className, value, max = 100, ...props }: ProgressProps) {
  const current = value == null ? null : Math.min(max, Math.max(0, value))
  const percent = current == null ? 0 : (current / max) * 100

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={current ?? undefined}
      data-state={current == null ? 'indeterminate' : current === max ? 'complete' : 'loading'}
      className={cn('relative h-2 w-full overflow-hidden rounded-full bg-primary/20', className)}
      {...props}
    >
      <div
        className="h-full w-full flex-1 bg-primary transition-all"
        style={{ transform: `translateX(-${100 - percent}%)` }}
      />
    </div>
  )
}

export { Progress }
