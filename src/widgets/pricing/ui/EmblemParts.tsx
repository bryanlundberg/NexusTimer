import { STYLE_EMBLEMS } from '@/entities/profile-style/model/types'
import { EmblemGem } from '@/entities/profile-style/ui/EmblemGem'
import type { PartsProps } from './parts-types'
import { PartsTray } from './PartsTray'

export const EMBLEMS = STYLE_EMBLEMS.filter((shape) => shape !== 'none')

export function EmblemParts({ profileStyle }: PartsProps) {
  return (
    <PartsTray profileStyle={profileStyle} className="grid grid-cols-6 justify-items-center px-3 py-5 sm:py-7">
      {EMBLEMS.map((shape) => (
        <EmblemGem key={shape} shape={shape} level={4} className="size-10 sm:size-14" />
      ))}
    </PartsTray>
  )
}
