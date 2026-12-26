import { useTranslations } from 'next-intl'
import { STYLE_EFFECTS } from '@/entities/profile-style/model/types'
import { EffectSample } from './EffectSample'
import type { StylePanelProps } from './panel-types'
import { StyleTile } from './StyleTile'

export function EffectPanel({ user, style, onChange }: StylePanelProps) {
  const t = useTranslations('Index.ProfileStyle')

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {STYLE_EFFECTS.map((effect) => (
        <StyleTile
          key={effect}
          label={t(`effects.${effect}`)}
          profileStyle={style}
          selected={style.effect === effect}
          onSelect={() => onChange('effect', effect)}
          effect={effect}
          className="h-32"
        >
          <EffectSample effect={effect} user={user} profileStyle={style} />
        </StyleTile>
      ))}
    </div>
  )
}
