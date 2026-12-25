'use client'

import { type ReactNode, useState } from 'react'
import { flushSync } from 'react-dom'
import type { StyleSet } from '@/features/profile-style-studio/model/styleSets'
import { revealFrom } from '@/shared/lib/revealFrom'
import RailFrame from '@/widgets/landing/ui/RailFrame'
import { PRICING_SETS } from '../model/sampleProfile'
import { EmblemStages } from './EmblemStages'
import { PartsList } from './PartsList'
import { PricingClosing } from './PricingClosing'
import { PricingHero } from './PricingHero'

export function PricingShowcase({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState(PRICING_SETS[0])

  const dress = (set: StyleSet, origin: Element) => revealFrom(origin, () => flushSync(() => setSelected(set)))

  return (
    <>
      <PricingHero selected={selected} onPick={dress} />
      <RailFrame>
        <div className="flex flex-col gap-16 px-2 py-14 md:gap-28 md:px-8 md:py-24">
          <PartsList profileStyle={selected.style} />
          <EmblemStages profileStyle={selected.style} />
          {children}
          <PricingClosing profileStyle={selected.style} />
        </div>
      </RailFrame>
    </>
  )
}
