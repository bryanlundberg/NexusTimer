import { useTranslations } from 'next-intl'
import { STYLE_FINISHES } from '@/entities/profile-style/model/types'
import { FinishLayer } from '@/entities/profile-style/ui/FinishLayer'
import { PlateBackdrop } from '@/entities/profile-style/ui/PlateBackdrop'
import { SAMPLE_PROFILE } from '../model/sampleProfile'
import type { PartsProps } from './parts-types'
import { PartsTray } from './PartsTray'

export const FINISHES = STYLE_FINISHES.filter((finish) => finish !== 'matte')

export function FinishParts({ profileStyle }: PartsProps) {
  const t = useTranslations('Index.ProfileStyle')

  return (
    <PartsTray profileStyle={profileStyle} className="grid grid-cols-2 gap-1.5 p-1.5 lg:grid-cols-4">
      {FINISHES.map((finish) => (
        <span key={finish}>
          <span className="relative isolate block aspect-[8/5] overflow-hidden bg-background">
            <PlateBackdrop plate={profileStyle.plate} seed={SAMPLE_PROFILE._id} className="inset-0" />
            <FinishLayer finish={finish} />
          </span>
          <span className="block px-2 pt-2 pb-2.5 text-base font-medium">{t(`finishes.${finish}`)}</span>
        </span>
      ))}
    </PartsTray>
  )
}
