import * as React from 'react'
import { cn } from '@/shared/lib/utils'

interface FitHeightProps {
  children: React.ReactNode
  className?: string
}

export function FitHeight({ children, className }: FitHeightProps) {
  const slotRef = React.useRef<HTMLDivElement>(null)
  const contentRef = React.useRef<HTMLDivElement>(null)

  React.useLayoutEffect(() => {
    const slot = slotRef.current
    const content = contentRef.current
    if (!slot || !content || typeof ResizeObserver === 'undefined') return

    const fit = () => {
      if (!slot.clientHeight || !content.offsetHeight) return
      content.style.scale = String(Math.min(1, slot.clientHeight / content.offsetHeight))
    }
    const observer = new ResizeObserver(fit)
    observer.observe(slot)
    observer.observe(content)
    fit()
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={slotRef} className={cn('relative w-full overflow-hidden', className)}>
      <div className="absolute inset-0 flex items-center justify-center">
        <div ref={contentRef} className="w-full shrink-0">
          {children}
        </div>
      </div>
    </div>
  )
}
