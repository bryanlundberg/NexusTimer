import { cn } from '@/shared/lib/utils'
import type { StylePlate } from '../model/types'
import { PlateArt } from './PlateArt'

interface PlateBackdropProps {
  plate: StylePlate
  seed: string
  wide?: boolean
  className?: string
}

export function PlateBackdrop({ plate, seed, wide = false, className }: PlateBackdropProps) {
  return (
    <div aria-hidden data-style-plate="" className={cn('pointer-events-none absolute overflow-hidden', className)}>
      {plate === 'none' ? (
        <div className="size-full bg-linear-to-br from-(--st-a) to-(--st-c)" />
      ) : (
        <PlateArt plate={plate} seed={seed} width={wide ? 960 : 400} />
      )}
    </div>
  )
}
