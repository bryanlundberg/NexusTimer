'use client'

import { useRef } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/shared/lib/utils'
import { triggerHaptic } from '@/shared/model/useHaptics'

interface GroupFilterProps {
  groups: { name: string; count: number }[]
  total: number
  value: string | null
  onChange: (group: string | null) => void
}

export default function GroupFilter({ groups, total, value, onChange }: GroupFilterProps) {
  const t = useTranslations('Index.AlgorithmsPage.filters')
  const scrollerRef = useRef<HTMLDivElement>(null)

  const choose = (chip: HTMLElement, group: string | null) => {
    triggerHaptic()
    onChange(group)
    const scroller = scrollerRef.current
    if (!scroller) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    scroller.scrollTo({
      left: group ? chip.offsetLeft - (scroller.clientWidth - chip.offsetWidth) / 2 : 0,
      behavior: reduced ? 'auto' : 'smooth'
    })
  }

  const options = [{ name: null, label: t('all'), count: total }, ...groups.map((g) => ({ ...g, label: g.name }))]

  return (
    <div className="-mx-3 max-md:sticky max-md:top-14 max-md:z-40 max-md:border-b max-md:glass-60 max-md:backdrop-blur-md sm:-mx-4 md:mx-0 md:mb-5">
      <div
        ref={scrollerRef}
        role="group"
        aria-label={t('group')}
        className="relative flex gap-1.5 overflow-x-auto px-3 py-1.5 scrollbar-hide sm:px-4 md:flex-wrap md:p-0"
      >
        {options.map(({ name, label, count }) => {
          const active = name === value
          return (
            <button
              key={name ?? ''}
              type="button"
              aria-pressed={active}
              onClick={(e) => choose(e.currentTarget, active ? null : name)}
              className={cn(
                'flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap px-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:bg-foreground/15 pointer-coarse:h-11',
                active ? 'bg-foreground text-background' : 'bg-foreground/5 hover:bg-foreground/10'
              )}
            >
              {label}
              <span className="tabular-nums opacity-60">{count}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
