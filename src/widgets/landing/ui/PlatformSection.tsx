'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Link } from '@/shared/config/i18n/navigation'
import SplitReveal from './SplitReveal'
import Reveal from './Reveal'
import ScrollTiltFrame from './ScrollTiltFrame'

export default function PlatformSection() {
  const t = useTranslations('LandingPage')

  return (
    <section className="px-4 pt-20 md:px-0 md:pt-28">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="font-[family-name:var(--font-space-grotesk)] text-balance text-4xl font-medium tracking-[-0.035em] md:text-6xl">
          <SplitReveal segments={[{ text: t('cross-platform.title') }]} onView />
        </h2>
        <Reveal delay={0.25}>
          <p className="mt-5 text-pretty text-base text-muted-foreground md:text-lg">{t('cross-platform.subtitle')}</p>
        </Reveal>
      </div>

      <div className="relative mt-10 pb-16 md:mt-20 md:px-10 md:pb-20">
        <div className="mx-auto w-[min(17rem,72vw)] overflow-hidden rounded-[28px] border-4 border-foreground/15 md:hidden">
          <Image
            src="/landing/timer-phone.webp"
            alt="NexusTimer mobile view"
            width={780}
            height={1688}
            sizes="272px"
            className="block h-auto w-full"
          />
        </div>

        <div className="relative hidden pr-[9%] md:block">
          <ScrollTiltFrame>
            <div className="overflow-hidden rounded-[12px] border border-border">
              <Image
                src="/landing/timer-desktop.webp"
                alt="NexusTimer desktop view"
                width={2560}
                height={1600}
                sizes="(min-width: 1200px) 1100px, 90vw"
                className="block h-auto w-full"
              />
            </div>
          </ScrollTiltFrame>
          <div className="absolute -bottom-6 right-0 w-[21%] overflow-hidden rounded-[22px] border-4 border-[oklch(0.32_0.01_265)] shadow-[0_24px_60px_oklch(0_0_0/60%)]">
            <Image
              src="/landing/timer-phone.webp"
              alt="NexusTimer mobile view"
              width={780}
              height={1688}
              sizes="260px"
              className="block h-auto w-full"
            />
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center md:mt-16">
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
    </section>
  )
}
