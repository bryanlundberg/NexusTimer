import { useTranslations } from 'next-intl'
import { STYLE_COLORS, STYLE_PLASTICS } from '@/entities/profile-style/model/types'
import { colorLabel } from '../model/styleLabels'
import type { StylePanelProps } from './panel-types'
import { ColorChips } from './ColorChips'
import { StyleTile } from './StyleTile'

export function ColorPanel({ style, onChange }: StylePanelProps) {
  const t = useTranslations('Index.ProfileStyle')

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2.5">
        <h2 className="text-[15px] font-semibold">{t('plastic')}</h2>
        <div className="grid grid-cols-3 gap-3">
          {STYLE_PLASTICS.map((plastic) => (
            <StyleTile
              key={plastic}
              label={t(`plastics.${plastic}`)}
              profileStyle={{ ...style, plastic }}
              selected={style.plastic === plastic}
              onSelect={() => onChange('plastic', plastic)}
              className="h-20"
            >
              <ColorChips className="size-6" />
            </StyleTile>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2.5">
        <h2 className="text-[15px] font-semibold">{t('colorway')}</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {STYLE_COLORS.map((color) => (
            <StyleTile
              key={color}
              label={colorLabel(color)}
              profileStyle={{ ...style, color }}
              selected={style.color === color}
              onSelect={() => onChange('color', color)}
              className="h-16"
            >
              <ColorChips className="size-5" />
            </StyleTile>
          ))}
        </div>
      </section>
    </div>
  )
}
