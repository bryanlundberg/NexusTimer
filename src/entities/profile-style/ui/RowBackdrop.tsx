import { cn } from '@/shared/lib/utils'
import type { ProfileStyle } from '../model/types'
import { FinishLayer } from './FinishLayer'
import { PlateBackdrop } from './PlateBackdrop'

interface RowBackdropProps {
  profileStyle: ProfileStyle
  seed: string
  wide?: boolean
  className?: string
}

export function RowBackdrop({ profileStyle, seed, wide = false, className = 'inset-0' }: RowBackdropProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none absolute -z-20 overflow-hidden bg-card [--surface-cut:12px] [clip-path:polygon(0_0,100%_0,100%_calc(100%-12px),calc(100%-12px)_100%,0_100%)]',
        className
      )}
    >
      <PlateBackdrop plate={profileStyle.plate} seed={seed} wide={wide} className="inset-0" />
      <FinishLayer finish={profileStyle.finish} />
    </span>
  )
}
