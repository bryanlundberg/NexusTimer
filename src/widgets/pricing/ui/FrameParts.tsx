import { STYLE_FRAMES } from '@/entities/profile-style/model/types'
import { StudioAvatar } from '@/features/profile-style-studio/ui/StudioAvatar'
import { SAMPLE_PROFILE } from '../model/sampleProfile'
import type { PartsProps } from './parts-types'
import { PartsTray } from './PartsTray'

export const FRAMES = STYLE_FRAMES.filter((frame) => frame !== 'none')

export function FrameParts({ profileStyle }: PartsProps) {
  return (
    <PartsTray
      profileStyle={profileStyle}
      className="flex flex-wrap justify-center gap-y-6 px-2 py-6 sm:gap-y-8 sm:py-8"
    >
      {FRAMES.map((frame) => (
        <span key={frame} aria-hidden className="flex w-1/5 justify-center lg:w-1/7">
          <StudioAvatar user={SAMPLE_PROFILE} frame={frame} className="size-10 sm:size-14" />
        </span>
      ))}
    </PartsTray>
  )
}
