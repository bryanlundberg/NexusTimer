import { STYLE_PLATES } from '@/entities/profile-style/model/types'
import { PlateBackdrop } from '@/entities/profile-style/ui/PlateBackdrop'
import { cn } from '@/shared/lib/utils'
import { PLATE_LABELS } from '../model/styleLabels'
import type { StylePanelProps } from './panel-types'
import { StyleTile } from './StyleTile'

export function PlatePanel({ user, style, onChange }: StylePanelProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {STYLE_PLATES.map((plate) => (
        <div key={plate} className={cn('grid', plate === 'none' && 'col-span-full')}>
          <StyleTile
            label={PLATE_LABELS[plate]}
            profileStyle={style}
            selected={style.plate === plate}
            onSelect={() => onChange('plate', plate)}
            className={plate === 'none' ? 'h-16' : 'aspect-[5/3]'}
          >
            <PlateBackdrop plate={plate} seed={user._id} className="inset-0" />
          </StyleTile>
        </div>
      ))}
    </div>
  )
}
