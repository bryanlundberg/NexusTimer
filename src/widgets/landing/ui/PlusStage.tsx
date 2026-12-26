'use client'

import { useId, useState } from 'react'
import { flushSync } from 'react-dom'
import { useTranslations } from 'next-intl'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import { PlateBackdrop } from '@/entities/profile-style/ui/PlateBackdrop'
import { revealFrom } from '@/shared/lib/revealFrom'
import { SHOWCASE_CUBERS, type ShowcaseCuber } from '../model/plusShowcase'
import PlusCard from './PlusCard'

export default function PlusStage() {
  const t = useTranslations('PricingPage')
  const group = useId()
  const [selected, setSelected] = useState(SHOWCASE_CUBERS[0])
  const { style } = selected.set

  const dress = (cuber: ShowcaseCuber, origin: Element) => revealFrom(origin, () => flushSync(() => setSelected(cuber)))

  return (
    <fieldset
      style={styleTokens(style.plastic, style.color)}
      className="relative isolate flex h-full min-w-0 flex-col justify-center overflow-hidden bg-background text-foreground"
    >
      <legend className="sr-only">{t('try')}</legend>
      <PlateBackdrop
        plate={style.plate}
        seed={selected.user._id}
        wide
        className="inset-0 -z-10 opacity-55 [mask-image:linear-gradient(black_30%,transparent_95%)]"
      />
      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-[calc(50%-7.5rem)] py-10 [scrollbar-width:none] sm:px-8 lg:overflow-visible xl:px-10">
        {SHOWCASE_CUBERS.map((cuber) => (
          <PlusCard key={cuber.set.id} cuber={cuber} group={group} selected={cuber === selected} onPick={dress} />
        ))}
      </div>
    </fieldset>
  )
}
