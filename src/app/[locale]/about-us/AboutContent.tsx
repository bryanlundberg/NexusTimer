import Image from 'next/image'
import { Link } from '@/shared/config/i18n/navigation'
import {
  ArrowLeftGlyph,
  ArrowRightGlyph,
  CodeGlyph,
  GemGlyph,
  GiftGlyph,
  ShieldCheckGlyph
} from '@/components/ui/glyph-icons'
import { Reveal } from '@/shared/ui/reveal/Reveal'
import { BrandMark } from '@/widgets/sidebar/ui/brand-mark'
import TeamSection from './TeamSection'
import LibrariesSection from './LibrariesSection'
import GrowthSection from './GrowthSection'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/shared/lib/utils'
import { ABOUT, CTA, DISCORD_URL, MOTIVATION, ORIGIN, REPO_URL, STATS } from './content'

const MOTIVATION_ICONS = { code: CodeGlyph, gift: GiftGlyph, shield: ShieldCheckGlyph, quality: GemGlyph } as const

export default function AboutContent() {
  return (
    <div className="lp-root min-h-dvh bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2">
          <BrandMark />
          <span className="font-brand text-base leading-tight font-bold tracking-tight">
            <span className="text-foreground">NEXUSTIMER</span>
            <span className="text-muted-foreground">.COM</span>
          </span>
        </Link>
        <Link
          href="/"
          className="group inline-flex min-h-11 items-center gap-2 text-base underline-offset-4 hover:underline active:opacity-70"
        >
          <ArrowLeftGlyph className="size-4 transition-transform group-hover:-translate-x-0.5" />
          {ABOUT.back}
        </Link>
      </header>

      <main>
        <section className="px-6 pt-8 pb-10 md:pt-14">
          <div className="mx-auto max-w-5xl">
            <h1 className="mb-5 font-display text-4xl leading-[1.05] font-bold tracking-[-0.02em] text-balance md:text-6xl">
              {ABOUT.title}
            </h1>
            <p className="max-w-3xl text-lg leading-relaxed text-pretty">{ABOUT.intro}</p>
          </div>
        </section>

        <section className="px-6 pb-16 md:pb-24">
          <dl className="mx-auto grid max-w-5xl grid-cols-2 gap-6 border-y py-6 md:grid-cols-4">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse justify-end">
                <dt className="text-base">{stat.label}</dt>
                <dd className="font-display text-3xl font-bold tracking-[-0.02em] tabular-nums md:text-4xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="lp-cv relative px-6 pb-20 md:pb-28">
          <Reveal className="mx-auto grid max-w-5xl gap-10 md:grid-cols-2 md:items-center md:gap-14">
            <div>
              <h2 className="font-display text-balance text-3xl md:text-4xl font-bold tracking-[-0.02em] text-foreground mb-6">
                {ORIGIN.title}
              </h2>
              <div className="space-y-4">
                {ORIGIN.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-[17px] leading-relaxed text-pretty">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            <div className="overflow-hidden">
              <Image
                src={ORIGIN.image.src}
                alt={ORIGIN.image.alt}
                width={ORIGIN.image.width}
                height={ORIGIN.image.height}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="block h-auto w-full"
              />
            </div>
          </Reveal>
        </section>

        <section className="lp-cv px-6 py-16 md:py-24">
          <Reveal className="mx-auto max-w-5xl">
            <h2 className="mb-4 font-display text-3xl font-bold tracking-[-0.02em] text-balance md:text-4xl">
              {MOTIVATION.title}
            </h2>
            <p className="mb-8 max-w-3xl text-lg leading-relaxed text-pretty">{MOTIVATION.intro}</p>
            <ul className="divide-y border-y">
              {MOTIVATION.items.map((item) => {
                const Icon = MOTIVATION_ICONS[item.icon]
                return (
                  <li key={item.title} className="flex items-start gap-4 py-5">
                    <Icon className="mt-0.5 size-6 shrink-0" aria-hidden />
                    <div className="grid flex-1 gap-1 md:grid-cols-[16rem_1fr] md:gap-8">
                      <h3 className="text-lg font-semibold">{item.title}</h3>
                      <p className="text-[17px] leading-relaxed text-pretty">{item.text}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </Reveal>
        </section>

        <TeamSection />

        <LibrariesSection />

        <GrowthSection />

        <section className="relative px-6 pt-8 pb-24">
          <div className="mx-auto max-w-5xl">
            <Reveal>
              <h2 className="font-display text-2xl md:text-4xl font-bold tracking-[-0.02em] text-foreground mb-4">
                {CTA.title}
              </h2>
              <p className="mb-8 text-lg text-pretty">{CTA.text}</p>

              <div className="flex flex-wrap items-center gap-3">
                <Link href="/app" className={cn(buttonVariants({ size: 'lg' }), 'group')}>
                  {CTA.app}
                  <ArrowRightGlyph className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  href={DISCORD_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ variant: 'outline', size: 'lg' })}
                >
                  {CTA.discord}
                </Link>
                <Link
                  href={REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ variant: 'outline', size: 'lg' })}
                >
                  {CTA.github}
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
    </div>
  )
}
