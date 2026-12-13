'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import SplitReveal from './SplitReveal'
import CornerHandles from './CornerHandles'
import FaqItem from './FaqItem'
import { FAQ_COUNT } from '../lib/faq'

export default function FaqSection() {
  const t = useTranslations('LandingPage.faq')
  const [open, setOpen] = useState(0)

  return (
    <section className="lp-section">
      <h2 className="text-center lp-title">
        <SplitReveal segments={[{ text: t('title') }]} onView />
      </h2>

      <div className="relative mt-10 grid gap-px border border-border bg-border md:mt-14 md:border-x-0">
        <CornerHandles />
        {Array.from({ length: FAQ_COUNT }, (_, i) => (
          <FaqItem
            key={i}
            question={t(`q${i + 1}`)}
            answer={t(`a${i + 1}`)}
            open={open === i}
            onToggle={() => setOpen(open === i ? -1 : i)}
          />
        ))}
      </div>
    </section>
  )
}
