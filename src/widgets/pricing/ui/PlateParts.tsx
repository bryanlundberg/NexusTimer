import { STYLE_PLATES } from '@/entities/profile-style/model/types'
import { PlateBackdrop } from '@/entities/profile-style/ui/PlateBackdrop'
import { SAMPLE_PROFILE } from '../model/sampleProfile'
import type { PartsProps } from './parts-types'
import { PartsTray } from './PartsTray'

export const PLATES = STYLE_PLATES.filter((plate) => plate !== 'none')

export function PlateParts({ profileStyle }: PartsProps) {
  return (
    <PartsTray profileStyle={profileStyle} className="grid grid-cols-4 gap-1.5 p-1.5 lg:grid-cols-6">
      {PLATES.map((plate) => (
        <span key={plate} className="relative aspect-[4/3] overflow-hidden bg-background">
          <PlateBackdrop plate={plate} seed={SAMPLE_PROFILE._id} className="inset-0" />
        </span>
      ))}
    </PartsTray>
  )
}
