import { useTranslations } from 'next-intl'
import { emblemTierFor } from '@/entities/profile-style/model/emblem-tiers'
import { STYLE_EMBLEMS } from '@/entities/profile-style/model/types'
import { EmblemGem } from '@/entities/profile-style/ui/EmblemGem'
import { EMBLEM_LABELS } from '../model/styleLabels'
import type { StylePanelProps } from './panel-types'
import { EmblemTimeline } from './EmblemTimeline'
import { StyleTile } from './StyleTile'

interface EmblemPanelProps extends StylePanelProps {
  months: number
  onMonthsChange: (months: number) => void
}

export function EmblemPanel({ style, months, onChange, onMonthsChange }: EmblemPanelProps) {
  const t = useTranslations('Index.ProfileStyle')
  const { level } = emblemTierFor(months)

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {STYLE_EMBLEMS.map((emblem) => (
          <StyleTile
            key={emblem}
            label={emblem === 'none' ? t('none') : EMBLEM_LABELS[emblem]}
            profileStyle={style}
            selected={style.emblem === emblem}
            onSelect={() => onChange('emblem', emblem)}
            className="h-24"
          >
            {emblem !== 'none' && <EmblemGem shape={emblem} level={level} className="size-13" />}
          </StyleTile>
        ))}
      </div>

      {style.emblem !== 'none' && (
        <EmblemTimeline style={style} shape={style.emblem} months={months} onMonthsChange={onMonthsChange} />
      )}
    </div>
  )
}
