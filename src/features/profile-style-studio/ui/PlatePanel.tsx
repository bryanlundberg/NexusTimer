import { STYLE_PLATES } from '@/entities/profile-style/model/types'
import { PlateBackdrop } from '@/entities/profile-style/ui/PlateBackdrop'
import { PLATE_LABELS } from '../model/styleLabels'
import type { StylePanelProps } from './panel-types'
import { StyleTile } from './StyleTile'

export function PlatePanel({ user, style, onChange }: StylePanelProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {STYLE_PLATES.map((plate) => (
        <StyleTile
          key={plate}
          label={PLATE_LABELS[plate]}
          profileStyle={style}
          selected={style.plate === plate}
          onSelect={() => onChange('plate', plate)}
          className="aspect-[5/3]"
        >
          <PlateBackdrop plate={plate} seed={user._id} className="inset-0" />
        </StyleTile>
      ))}
    </div>
  )
}
