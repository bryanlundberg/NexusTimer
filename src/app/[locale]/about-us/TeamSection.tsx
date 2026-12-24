import Image from 'next/image'
import { ArrowUpRightGlyph } from '@/components/ui/glyph-icons'
import { Reveal } from '@/shared/ui/reveal/Reveal'
import { TEAM } from './content'

export default function TeamSection() {
  const { maintainer } = TEAM

  return (
    <section className="lp-cv relative px-6 py-20 md:py-28">
      <div className="mx-auto max-w-5xl">
        <Reveal className="mb-12 max-w-3xl">
          <h2 className="font-display text-balance text-3xl md:text-4xl font-bold tracking-[-0.02em] text-foreground">
            {TEAM.title}
          </h2>
        </Reveal>

        <Reveal className="grid gap-8 md:grid-cols-[200px_1fr] md:gap-12">
          <div className="flex items-center gap-4 md:flex-col md:items-start">
            <Image
              src={maintainer.avatar}
              alt={maintainer.name}
              width={160}
              height={160}
              unoptimized
              className="h-20 w-20 shrink-0 notch-br border border-border bg-muted object-cover md:h-40 md:w-40"
            />
            <div>
              <p className="font-semibold text-foreground">{maintainer.name}</p>
              <p className="text-base">{maintainer.role}</p>
              <a
                href={maintainer.github}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-1 min-h-11 text-base underline-offset-4 hover:underline"
              >
                @{maintainer.handle}
                <ArrowUpRightGlyph className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            </div>
          </div>

          <div className="max-w-2xl space-y-4">
            {maintainer.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-[17px] leading-relaxed text-pretty">
                {paragraph}
              </p>
            ))}
          </div>
        </Reveal>

        <Reveal className="mt-16 border-t border-border pt-10">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <p className="flex items-center gap-2.5 text-lg font-semibold">
              {TEAM.contributorsLabel}
              <span className="tabular-nums">{TEAM.contributors.length}</span>
            </p>
            <a
              href={TEAM.contributorsUrl}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex items-center gap-1 min-h-11 text-base underline-offset-4 hover:underline"
            >
              {TEAM.contributorsLink}
              <ArrowUpRightGlyph className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </div>
          <p className="mb-8 max-w-2xl text-[17px] leading-relaxed text-pretty">{TEAM.contributorsText}</p>
          <ul className="flex flex-wrap gap-2">
            {TEAM.contributors.map((login) => (
              <li key={login}>
                <a
                  href={`https://github.com/${login}`}
                  target="_blank"
                  rel="noreferrer"
                  title={login}
                  className="block outline-none transition-transform duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <Image
                    src={`https://github.com/${login}.png?size=96`}
                    alt={login}
                    width={44}
                    height={44}
                    unoptimized
                    className="h-11 w-11 rounded-full border border-border bg-foreground/[0.04] object-cover"
                  />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
