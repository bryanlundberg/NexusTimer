import { useTranslations } from 'next-intl'

const STEPS = ['step1', 'step2', 'step3'] as const

export default function HowToPlay() {
  const t = useTranslations('Multiplayer.how-to-play')

  return (
    <section className="mt-10 border-t border-border/50 pt-6">
      <h2 className="mb-4 text-base font-semibold">{t('title')}</h2>
      <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
        {STEPS.map((step, i) => (
          <li key={step} className="flex items-start gap-3">
            <span className="grid size-7 shrink-0 place-items-center bg-muted font-display text-sm font-bold">
              {i + 1}
            </span>
            <span className="pt-0.5 text-[15px] leading-snug text-muted-foreground">{t(step)}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
