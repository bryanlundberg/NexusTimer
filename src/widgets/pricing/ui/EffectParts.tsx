import { useTranslations } from 'next-intl'
import { playEffect, playOnHover } from '@/entities/profile-style/lib/playEffect'
import { STYLE_EFFECTS } from '@/entities/profile-style/model/types'
import { EffectSample } from '@/features/profile-style-studio/ui/EffectSample'
import { SAMPLE_PROFILE } from '../model/sampleProfile'
import type { PartsProps } from './parts-types'
import { PartsTray } from './PartsTray'

export const EFFECTS = STYLE_EFFECTS.filter((effect) => effect !== 'none')

export function EffectParts({ profileStyle }: PartsProps) {
  const t = useTranslations('Index.ProfileStyle')

  return (
    <PartsTray profileStyle={profileStyle} className="grid grid-cols-2 gap-1.5 p-1.5 lg:grid-cols-4">
      {EFFECTS.map((effect) => (
        <button
          key={effect}
          type="button"
          onPointerEnter={playOnHover(effect)}
          onClick={({ currentTarget }) => playEffect(currentTarget, effect)}
          className="cursor-pointer text-left first:col-span-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground"
        >
          <span className="relative isolate flex h-30 items-center justify-center overflow-hidden bg-background sm:h-36">
            <EffectSample effect={effect} user={SAMPLE_PROFILE} profileStyle={profileStyle} />
          </span>
          <span className="block px-2 pt-2 pb-2.5 text-base font-medium">{t(`effects.${effect}`)}</span>
        </button>
      ))}
    </PartsTray>
  )
}
