import { useTranslations } from 'next-intl'
import { STYLE_FRAMES } from '@/entities/profile-style/model/types'
import { FRAME_LABELS } from '../model/styleLabels'
import type { StylePanelProps } from './panel-types'
import { StudioAvatar } from './StudioAvatar'
import { StyleTile } from './StyleTile'

export function FramePanel({ user, style, onChange }: StylePanelProps) {
  const t = useTranslations('Index.ProfileStyle')

  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
      {STYLE_FRAMES.map((frame) => (
        <StyleTile
          key={frame}
          label={frame === 'none' ? t('none') : FRAME_LABELS[frame]}
          profileStyle={style}
          selected={style.frame === frame}
          onSelect={() => onChange('frame', frame)}
          className="aspect-square"
        >
          <StudioAvatar user={user} frame={frame} className="size-14 sm:size-20" />
        </StyleTile>
      ))}
    </div>
  )
}
