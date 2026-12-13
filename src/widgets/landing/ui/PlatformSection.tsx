'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { BluetoothGlyph, BookGlyph, LineChartGlyph } from '@/components/ui/glyph-icons'
import { Link } from '@/shared/config/i18n/navigation'
import SplitReveal from './SplitReveal'
import Reveal from './Reveal'
import CornerHandles from './CornerHandles'
import ScrollTiltFrame from './ScrollTiltFrame'
import SpotlightCard from './SpotlightCard'

export default function PlatformSection() {
  const t = useTranslations('LandingPage')

  const features = [
    { icon: BluetoothGlyph, title: t('bento.smart-title'), desc: t('bento.smart-desc') },
    { icon: BookGlyph, title: t('bento.algs-title'), desc: t('bento.algs-desc') },
    { icon: LineChartGlyph, title: t('bento.stats-title'), desc: t('bento.stats-desc') }
  ]

  return (
    <section className="lp-section">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="lp-title">
          <SplitReveal segments={[{ text: t('cross-platform.title') }]} onView />
        </h2>
        <Reveal delay={0.25}>
          <p className="mt-4 text-pretty text-base text-muted-foreground md:text-xl">{t('cross-platform.subtitle')}</p>
        </Reveal>
      </div>

      <div className="relative mt-10 md:mt-14 md:px-10">
        <ScrollTiltFrame>
          <div className="overflow-hidden rounded-[16px] border border-border">
            <Image
              src="/landing/desk2.webp"
              alt={t('cross-platform.title')}
              width={2558}
              height={1331}
              unoptimized
              className="block h-auto w-full"
            />
          </div>
        </ScrollTiltFrame>

        <div className="my-8 flex flex-col items-center justify-center gap-4 text-center sm:flex-row">
          <p className="text-base text-muted-foreground">{t('cross-platform.android-note')}</p>
          <Link
            href="https://play.google.com/store/apps/details?id=com.nexustimer"
            target="_blank"
            rel="noreferrer"
            aria-label={t('cross-platform.google-play')}
            className="inline-flex"
          >
            <Image
              src="/landing/gp.avif"
              alt={t('cross-platform.google-play')}
              width={186}
              height={55}
              className="h-11 w-auto"
              unoptimized
            />
          </Link>
        </div>
      </div>

      <div className="relative mx-auto mt-10 grid gap-px border border-border bg-border md:mt-0 md:border-x-0 md:grid-cols-3">
        <CornerHandles />
        {features.map(({ icon: Icon, title, desc }, i) => (
          <SpotlightCard key={title} index={i} className="bg-background p-6 md:p-8">
            <Icon className="size-6 text-foreground" aria-hidden />
            <h3 className="mt-4 text-xl font-medium md:text-2xl text-foreground">{title}</h3>
            <p className="mt-2 text-base leading-relaxed text-muted-foreground text-pretty">{desc}</p>
          </SpotlightCard>
        ))}
      </div>
    </section>
  )
}
