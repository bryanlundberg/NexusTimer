'use client'

import { useContext, useRef } from 'react'
import dynamic from 'next/dynamic'
import { useTranslations } from 'next-intl'
import { useInView } from 'motion/react'
import { Link } from '@/shared/config/i18n/navigation'
import { pillGhost, pillInverse } from '../lib/pill'
import { LandingScrollContext } from '../model/landingScroll'
import CornerHandles from './CornerHandles'
import Reveal from './Reveal'
import SplitReveal from './SplitReveal'

const PlusStage = dynamic(() => import('./PlusStage'), { ssr: false })

export default function PlusSection() {
  const t = useTranslations('PricingPage')
  const stage = useRef<HTMLDivElement>(null)
  const root = useContext(LandingScrollContext)
  const near = useInView(stage, { root, margin: '1000px 0px', once: true })

  return (
    <section className="pt-20 md:pt-28">
      <div className="mx-auto max-w-3xl px-4 text-center">
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-balance text-4xl font-medium tracking-[-0.035em] md:text-6xl">
          <SplitReveal segments={[{ text: t('closing') }]} onView />
        </h2>
        <Reveal delay={0.25}>
          <p className="mt-5 text-pretty text-base text-muted-foreground md:text-lg">{t('intro')}</p>
        </Reveal>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/account/style" className={pillInverse}>
            {t('cta')}
          </Link>
          <Link href="/pricing" className={pillGhost}>
            {t('parts.title')}
          </Link>
        </div>
        <p className="mt-4 text-[15px] text-pretty text-muted-foreground">{t('hint')}</p>
      </div>

      <div ref={stage} className="relative mt-12 h-[24rem] border-y border-border md:mt-16 md:h-[27rem]">
        <CornerHandles />
        {near ? <PlusStage /> : null}
      </div>
    </section>
  )
}
