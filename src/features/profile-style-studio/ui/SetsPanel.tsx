import { EffectStage } from '@/entities/profile-style/ui/EffectStage'
import { FinishLayer } from '@/entities/profile-style/ui/FinishLayer'
import { PlateBackdrop } from '@/entities/profile-style/ui/PlateBackdrop'
import { StyledName } from '@/entities/profile-style/ui/StyledName'
import type { ProfileStyle } from '@/entities/profile-style/model/types'
import { STYLE_SETS } from '../model/styleSets'
import type { StudioUser } from './panel-types'
import { StudioAvatar } from './StudioAvatar'
import { StyleTile } from './StyleTile'

interface SetsPanelProps {
  user: StudioUser
  style: ProfileStyle
  onPick: (style: ProfileStyle) => void
}

const isSame = (a: ProfileStyle, b: ProfileStyle) =>
  (Object.keys(a) as (keyof ProfileStyle)[]).every((slot) => a[slot] === b[slot])

export function SetsPanel({ user, style, onPick }: SetsPanelProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {STYLE_SETS.map((set) => (
        <StyleTile
          key={set.id}
          label={set.label}
          profileStyle={set.style}
          selected={isSame(set.style, style)}
          onSelect={() => onPick(set.style)}
          effect={set.style.effect}
          className="h-40 flex-col gap-5 pt-3 [--finish-fade:108px]"
        >
          <PlateBackdrop
            plate={set.style.plate}
            seed={user._id}
            className="inset-x-0 top-0 h-28 [mask-image:linear-gradient(black_50%,transparent)]"
          />
          <FinishLayer finish={set.style.finish} />
          <EffectStage />
          <StudioAvatar user={user} frame={set.style.frame} className="size-15" />
          <span className="relative flex max-w-full justify-center px-3 text-sm font-semibold">
            <StyledName variant={set.style.name} className="truncate">
              {user.name}
            </StyledName>
          </span>
        </StyleTile>
      ))}
    </div>
  )
}
