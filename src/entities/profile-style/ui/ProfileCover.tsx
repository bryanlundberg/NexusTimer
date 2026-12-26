import { cn } from '@/shared/lib/utils'
import type { ProfileStyle } from '../model/types'
import { FinishLayer } from './FinishLayer'
import { PlateBackdrop } from './PlateBackdrop'

const FADE = `linear-gradient(${[
  'black var(--cover-solid, 40%)',
  'rgb(0 0 0 / 0.78) calc(var(--cover-solid, 40%) * 0.7 + var(--cover-end, 100%) * 0.3)',
  'rgb(0 0 0 / 0.22) calc(var(--cover-solid, 40%) * 0.3 + var(--cover-end, 100%) * 0.7)',
  'transparent var(--cover-end, 100%)'
].join(', ')})`

interface ProfileCoverProps {
  profileStyle: ProfileStyle
  seed: string
  className?: string
}

export function ProfileCover({ profileStyle, seed, className }: ProfileCoverProps) {
  return (
    <div
      aria-hidden
      style={{ maskImage: FADE }}
      className={cn('pointer-events-none absolute inset-x-0 top-0 overflow-hidden', className)}
    >
      <PlateBackdrop plate={profileStyle.plate} seed={seed} wide className="inset-0" />
      {profileStyle.finish !== 'led' && <FinishLayer finish={profileStyle.finish} />}
    </div>
  )
}
