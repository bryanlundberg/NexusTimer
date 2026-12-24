import { motion } from 'motion/react'
import { type ElementType } from 'react'
import { cn } from '@/shared/lib/utils'

type Props = {
  icon: ElementType
  label: string
  active: boolean
  hasBadge?: boolean
}

export function MobileBottomNavTab({ icon: Icon, label, active, hasBadge = false }: Props) {
  return (
    <motion.div
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 500, damping: 22 }}
      className="flex w-full min-w-0 flex-col items-center justify-center gap-1 py-2 px-1"
    >
      <span className="relative">
        <Icon
          className={cn('size-6 transition-colors', active ? 'text-foreground' : 'text-muted-foreground')}
          aria-hidden="true"
        />
        {hasBadge && (
          <span
            aria-hidden
            className="absolute -top-0.5 -right-1 size-2.5 rounded-full bg-cube-red ring-2 ring-background"
          />
        )}
      </span>
      <span
        className={cn(
          'max-w-full truncate text-[11px] font-medium transition-colors',
          active ? 'text-foreground' : 'text-muted-foreground'
        )}
      >
        {label}
      </span>
      {active && (
        <motion.span
          layoutId="mobile-bottom-nav-indicator"
          className="absolute -top-px h-0.5 w-8 rounded-full bg-foreground"
          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
        />
      )}
    </motion.div>
  )
}
