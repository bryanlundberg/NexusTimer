'use client'

import { useTranslations } from 'next-intl'
import SplitReveal from './SplitReveal'
import Reveal from './Reveal'
import SnapRow from './SnapRow'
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
    <section className="px-4 pt-20 md:px-0 md:pt-28">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-balance text-4xl font-medium tracking-[-0.035em] md:text-6xl">
          <SplitReveal segments={[{ text: t('title') }]} onView />
        </h2>
        <Reveal delay={0.25}>
          <p className="mt-5 text-pretty text-base text-muted-foreground md:text-lg">{t('subtitle')}</p>
        </Reveal>
      </div>

      <SnapRow>
        <div aria-hidden className="hidden md:contents">
          <CornerHandles />
        </div>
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
          className="md:col-span-3"
        />
      </SnapRow>
    </section>
  )
}
