import { useEffect, useRef } from 'react'
import { poseEffect } from '@/entities/profile-style/lib/playEffect'
import type { ProfileStyle, StyleEffect } from '@/entities/profile-style/model/types'
import { EffectStage } from '@/entities/profile-style/ui/EffectStage'
import { PlateBackdrop } from '@/entities/profile-style/ui/PlateBackdrop'
import type { StudioUser } from './panel-types'
import { StudioAvatar } from './StudioAvatar'

interface EffectSampleProps {
  effect: StyleEffect
  user: StudioUser
  profileStyle: ProfileStyle
}

export function EffectSample({ effect, user, profileStyle }: EffectSampleProps) {
  const stage = useRef<HTMLSpanElement>(null)
  const { plastic, color, plate, frame } = profileStyle

  useEffect(() => poseEffect(stage.current, effect), [effect, plastic, color, plate, frame])

  return (
    <>
      <PlateBackdrop plate={plate} seed={user._id} className="inset-0" />
      <EffectStage ref={stage} />
      <StudioAvatar user={user} frame={frame} className="size-14" />
    </>
  )
}
