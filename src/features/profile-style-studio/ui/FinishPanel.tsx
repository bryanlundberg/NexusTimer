import { useTranslations } from 'next-intl'
import { STYLE_FINISHES } from '@/entities/profile-style/model/types'
import { FinishLayer } from '@/entities/profile-style/ui/FinishLayer'
import { PlateBackdrop } from '@/entities/profile-style/ui/PlateBackdrop'
import type { StylePanelProps } from './panel-types'
import { StyleTile } from './StyleTile'

export function FinishPanel({ user, style, onChange }: StylePanelProps) {
  const t = useTranslations('Index.ProfileStyle')

  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
      {STYLE_FINISHES.map((finish) => (
        <StyleTile
          key={finish}
          label={t(`finishes.${finish}`)}
          profileStyle={style}
          selected={style.finish === finish}
          onSelect={() => onChange('finish', finish)}
          className="aspect-[4/3]"
        >
          <PlateBackdrop
            plate={style.plate}
            seed={user._id}
            className="inset-0 [mask-image:linear-gradient(black_30%,transparent_85%)]"
          />
          <FinishLayer finish={finish} />
        </StyleTile>
      ))}
    </div>
  )
}
