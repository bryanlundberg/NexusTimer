import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'
import SpotlightCard from './SpotlightCard'

export default function FeatureCard({
  title,
  desc,
  visual,
  highlight = false,
  wide = false,
  index = 0,
  className
}: {
  title: string
  desc: string
  visual: ReactNode
  highlight?: boolean
  wide?: boolean
  index?: number
  className?: string
}) {
  return (
    <SpotlightCard
      index={index}
      className={cn(
        'flex min-w-0 flex-col gap-6 p-4 min-[400px]:p-6 xl:gap-8 xl:p-8',
        wide && 'md:flex-row md:items-center md:gap-12',
        highlight ? 'lp-panel' : 'bg-background',
        className
      )}
    >
      <div className={cn(wide && 'md:flex-1')}>
        <h3 className="font-[family-name:var(--font-space-grotesk)] text-xl font-medium tracking-[-0.02em] md:text-2xl">
          {title}
        </h3>
        <p className="mt-2 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground md:text-base">{desc}</p>
      </div>
      <div
        className={cn(
          'mt-auto overflow-hidden text-foreground',
          wide && 'md:mt-0 md:flex-1',
          !highlight && !wide && 'lp-window rounded-[10px] border border-border bg-background p-2.5 min-[400px]:p-4',
          wide && 'p-3'
        )}
      >
        {visual}
      </div>
    </SpotlightCard>
  )
}
