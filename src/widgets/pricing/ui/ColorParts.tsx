import { STYLE_COLORS } from '@/entities/profile-style/model/types'
import { ColorFace } from './ColorFace'
import type { PartsProps } from './parts-types'
import { PartsTray } from './PartsTray'

export function ColorParts({ profileStyle }: PartsProps) {
  return (
    <PartsTray profileStyle={profileStyle} className="grid grid-cols-9 gap-2 p-4 lg:grid-cols-12 lg:p-5">
      {STYLE_COLORS.map((color) => (
        <ColorFace key={color} plastic={profileStyle.plastic} color={color} />
      ))}
    </PartsTray>
  )
}
