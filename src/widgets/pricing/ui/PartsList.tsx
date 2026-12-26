import { useTranslations } from 'next-intl'
import { STYLE_COLORS, STYLE_FINISHES } from '@/entities/profile-style/model/types'
import { cn } from '@/shared/lib/utils'
import { heading } from '../lib/heading'
import { ColorParts } from './ColorParts'
import { EffectParts, EFFECTS } from './EffectParts'
import { EMBLEMS, EmblemParts } from './EmblemParts'
import { FinishParts } from './FinishParts'
import { FrameParts, FRAMES } from './FrameParts'
import { NAME_EFFECTS, NameParts } from './NameParts'
import type { PartsProps } from './parts-types'
import { PartsRow } from './PartsRow'
import { PlateParts, PLATES } from './PlateParts'

const PARTS = [
  { id: 'frames', count: FRAMES.length, Pieces: FrameParts },
  { id: 'plates', count: PLATES.length, Pieces: PlateParts },
  { id: 'colors', count: STYLE_COLORS.length, Pieces: ColorParts },
  { id: 'names', count: NAME_EFFECTS.length, Pieces: NameParts },
  { id: 'finishes', count: STYLE_FINISHES.length, Pieces: FinishParts },
  { id: 'effects', count: EFFECTS.length, Pieces: EffectParts },
  { id: 'emblems', count: EMBLEMS.length, Pieces: EmblemParts }
] as const

export function PartsList({ profileStyle }: PartsProps) {
  const t = useTranslations('PricingPage.parts')

  return (
    <section>
      <h2 className={cn(heading, 'mb-8 text-4xl tracking-[-0.035em] md:mb-12 md:text-6xl')}>{t('title')}</h2>
      <ul>
        {PARTS.map(({ id, count, Pieces }) => (
          <PartsRow key={id} title={t(`${id}.title`)} count={count} note={t(`${id}.note`)}>
            <Pieces profileStyle={profileStyle} />
          </PartsRow>
        ))}
      </ul>
    </section>
  )
}
