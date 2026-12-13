'use client'

import { useTranslations } from 'next-intl'
import SplitReveal from './SplitReveal'
import Reveal from './Reveal'
import CornerHandles from './CornerHandles'
import FeatureCard from './FeatureCard'
import CompareVisual from './CompareVisual'
import SmartCubeVisual from './SmartCubeVisual'
import ProfileVisual from './ProfileVisual'
import AlgorithmsVisual from './AlgorithmsVisual'
import StatsVisual from './StatsVisual'
import OfflineVisual from './OfflineVisual'

export default function FeatureGrid() {
  const t = useTranslations('LandingPage.bento')

  return (
    <section className="lp-section lp-features">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="lp-title">
          <SplitReveal segments={[{ text: t('title') }]} onView />
        </h2>
        <Reveal delay={0.25}>
          <p className="mt-4 text-pretty text-base text-muted-foreground md:text-xl">{t('subtitle')}</p>
        </Reveal>
      </div>

      <div className="relative mt-10 grid grid-cols-1 gap-px border border-border bg-border md:mt-14 md:border-x-0 md:grid-cols-2 xl:grid-cols-3">
        <CornerHandles />
        <FeatureCard
          index={0}
          title={t('stats-benefit')}
          desc={t('stats-story')}
          visual={<StatsVisual />}
          className="md:col-span-2"
        />
        <FeatureCard
          index={1}
          title={t('smart-benefit')}
          desc={t('smart-story')}
          visual={<SmartCubeVisual />}
          highlight
        />
        <FeatureCard index={2} title={t('algs-benefit')} desc={t('algs-story')} visual={<AlgorithmsVisual />} />
        <FeatureCard index={3} title={t('profile-benefit')} desc={t('profile-story')} visual={<ProfileVisual />} />
        <FeatureCard index={4} title={t('compare-benefit')} desc={t('compare-story')} visual={<CompareVisual />} />
        <FeatureCard
          index={5}
          title={t('offline-benefit')}
          desc={t('offline-story')}
          visual={<OfflineVisual />}
          wide
          className="col-span-full"
        />
      </div>
    </section>
  )
}
