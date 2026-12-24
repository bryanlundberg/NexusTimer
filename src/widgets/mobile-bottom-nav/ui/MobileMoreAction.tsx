import type { ElementType } from 'react'
import { triggerHaptic } from '@/shared/model/useHaptics'
import { MORE_TILE_LABEL, moreTile } from '@/widgets/mobile-bottom-nav/ui/more-tile'

interface MobileMoreActionProps {
  icon: ElementType
  label: string
  onClick: () => void
}

export function MobileMoreAction({ icon: Icon, label, onClick }: MobileMoreActionProps) {
  return (
    <button
      type="button"
      onClick={() => {
        triggerHaptic()
        onClick()
      }}
      className={moreTile()}
    >
      <Icon className="size-7" aria-hidden="true" />
      <span className={MORE_TILE_LABEL}>{label}</span>
    </button>
  )
}
