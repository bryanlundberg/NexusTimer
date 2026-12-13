import type { ElementType } from 'react'
import { CheckGlyph } from '@/components/ui/glyph-icons'
import { BrandMark } from '@/widgets/sidebar/ui/brand-mark'
import { cn } from '@/shared/lib/utils'

export type MergedFeature = { icon: ElementType; label: string }

export default function AccountMerge({
  title,
  features,
  active
}: {
  title: string
  features: MergedFeature[]
  active: number
}) {
  return (
    <div className="lp-panel relative isolate flex flex-col items-center rounded-[16px] px-3 pb-8 pt-14 text-center md:px-8 md:pb-12">
      <div aria-hidden className="lp-glow" />

      <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2">
        <span aria-hidden className="lp-ping absolute inset-0 rounded-[14px] border border-foreground" />
        <span className="relative flex size-14 items-center justify-center rounded-[14px] border border-border bg-[#0c1b36]">
          <BrandMark />
        </span>
      </div>

      <h3 className="font-[family-name:var(--font-space-grotesk)] text-balance text-3xl font-medium tracking-[-0.03em] md:text-[2.625rem]">
        {title}
      </h3>

      <ul className="mt-6 flex w-full max-w-5xl flex-col gap-1 sm:flex-row sm:flex-wrap sm:justify-center md:gap-x-3 rounded-[12px] border border-border bg-[#06183e]/40 p-2 md:p-4 backdrop-blur-sm">
        {features.map(({ icon: Icon, label }, i) => (
          <li
            key={label}
            className={cn(
              'flex max-w-full items-center gap-2 text-left rounded-[8px] px-2 py-2.5 md:gap-3 md:px-4 transition-colors duration-300',
              i === active && 'bg-foreground/12'
            )}
          >
            <Icon className="size-5 shrink-0" aria-hidden />
            <span className="text-sm font-medium sm:text-base">{label}</span>
            <span
              className={cn(
                'ml-auto flex size-5 shrink-0 items-center justify-center rounded-full sm:ml-0 bg-foreground transition-transform duration-300',
                i === active ? 'scale-110' : 'scale-100'
              )}
            >
              <CheckGlyph className="size-3 text-[var(--lp-accent)]" strokeWidth={3} aria-hidden />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
