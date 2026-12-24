import { ArrowUpRightGlyph } from '@/components/ui/glyph-icons'
import { Reveal } from '@/shared/ui/reveal/Reveal'
import { LIBRARIES, LIBRARIES_SECTION } from './content'

export default function LibrariesSection() {
  return (
    <section className="lp-cv px-6 py-20 md:py-28">
      <div className="mx-auto max-w-5xl">
        <Reveal className="mb-8 max-w-3xl">
          <h2 className="font-display text-balance text-3xl md:text-4xl font-bold tracking-[-0.02em] text-foreground mb-6">
            {LIBRARIES_SECTION.title}
          </h2>
          <p className="text-lg leading-relaxed text-pretty">{LIBRARIES_SECTION.text}</p>
        </Reveal>

        <Reveal>
          <ul className="divide-y border-y">
            {LIBRARIES.map((library) => (
              <li key={library.name}>
                <a
                  href={library.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start gap-4 py-5 active:bg-foreground/5"
                >
                  <div className="grid flex-1 gap-1 md:grid-cols-[16rem_1fr] md:gap-8">
                    <h3 className="text-lg font-semibold underline-offset-4 group-hover:underline">{library.name}</h3>
                    <div className="flex flex-col gap-1">
                      <p className="text-[17px] leading-relaxed text-pretty">{library.text}</p>
                      <p className="text-[15px] text-muted-foreground">{library.tags.join(', ')}</p>
                    </div>
                  </div>
                  <ArrowUpRightGlyph className="mt-1 size-5 shrink-0" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
