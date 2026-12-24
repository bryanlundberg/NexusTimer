'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { useLocale } from 'next-intl'
import { TabsList, TabsTrigger } from '@/components/ui/tabs'
import { INDICATOR_SPRING } from '@/shared/lib/motion'
import { scrollEdgesMask, useScrollEdges } from '@/shared/model/use-scroll-edges'

export interface ProfileTabItem {
  value: string
  label: string
  count?: number
}

export function ProfileTabBar({ items, activeValue }: { items: ProfileTabItem[]; activeValue: string }) {
  const locale = useLocale()
  const listRef = useRef<HTMLDivElement>(null)
  const centeredValue = useRef<string | null>(null)
  const [scrollerRef, edges] = useScrollEdges<HTMLDivElement>()
  const mask = scrollEdgesMask(edges)
  const countFormat = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 })
  const layoutKey = items.map((item) => item.count ?? '').join()

  useEffect(() => {
    const active = listRef.current?.querySelector<HTMLElement>('[data-state=active]')
    const scroller = listRef.current?.parentElement
    if (!active || !scroller) return
    const behavior = centeredValue.current && centeredValue.current !== activeValue ? 'smooth' : 'instant'
    centeredValue.current = activeValue
    scroller.scrollTo({ left: active.offsetLeft - (scroller.clientWidth - active.offsetWidth) / 2, behavior })
  }, [activeValue, layoutKey])

  return (
    <div
      ref={scrollerRef}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
      className="scroll-fade-x relative overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <TabsList ref={listRef} className="flex h-auto w-max items-center justify-start gap-1 bg-transparent p-0">
        {items.map(({ value, label, count }) => (
          <TabsTrigger
            key={value}
            value={value}
            className="relative isolate h-10 flex-none gap-1.5 border-0 px-3.5 text-[15px] text-muted-foreground hover:text-foreground data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none pointer-coarse:h-11 dark:data-[state=active]:bg-transparent"
          >
            {value === activeValue && (
              <motion.span
                layoutId="people-tab-indicator"
                transition={INDICATOR_SPRING}
                className="absolute inset-0 -z-10 bg-primary/15"
              />
            )}
            {label}
            {count !== undefined && (
              <span className="text-[13px] font-normal tabular-nums opacity-65">{countFormat.format(count)}</span>
            )}
          </TabsTrigger>
        ))}
      </TabsList>
    </div>
  )
}
