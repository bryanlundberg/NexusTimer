import { useTranslations } from 'next-intl'
import { emblemTierFor } from '../model/emblem-tiers'
import type { StyleEmblem as EmblemShapeId } from '../model/types'
import { EmblemGem } from './EmblemGem'

interface StyleEmblemProps {
  shape: EmblemShapeId
  months: number
  className?: string
}

export function StyleEmblem({ shape, months, className }: StyleEmblemProps) {
  const t = useTranslations('Index.ProfileStyle')
  if (shape === 'none') return null

  const tier = emblemTierFor(months)
  const label = t('emblem-label', { tier: tier.label, count: months })

  return (
    <span role="img" aria-label={label} title={label} className="relative z-10 flex shrink-0">
      <EmblemGem shape={shape} level={tier.level} className={className} />
    </span>
  )
}
