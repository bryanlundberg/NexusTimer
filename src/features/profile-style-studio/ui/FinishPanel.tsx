import { useTranslations } from 'next-intl'
import { STYLE_FINISHES } from '@/entities/profile-style/model/types'
import { FinishLayer } from '@/entities/profile-style/ui/FinishLayer'
import { PlateBackdrop } from '@/entities/profile-style/ui/PlateBackdrop'
import { cn } from '@/shared/lib/utils'
import type { StylePanelProps } from './panel-types'
import { StyleTile } from './StyleTile'

export function FinishPanel({ user, style, onChange }: StylePanelProps) {
  const t = useTranslations('Index.ProfileStyle')

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {STYLE_FINISHES.map((finish) => (
        <div key={finish} className={cn('grid', finish === 'matte' && 'max-sm:col-span-full')}>
          <StyleTile
            label={t(`finishes.${finish}`)}
            profileStyle={style}
            selected={style.finish === finish}
            onSelect={() => onChange('finish', finish)}
            className={cn('aspect-[4/3]', finish === 'matte' && 'max-sm:aspect-[7/2]')}
          >
            <PlateBackdrop
              plate={style.plate}
              seed={user._id}
              className="inset-0 [mask-image:linear-gradient(black_30%,transparent_85%)]"
            />
            <FinishLayer finish={finish} />
          </StyleTile>
        </div>
      ))}
    </div>
  )
}
