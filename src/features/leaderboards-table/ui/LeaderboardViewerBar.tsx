'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { ChevronDownGlyph } from '@/components/ui/glyph-icons'
import formatTime from '@/shared/lib/formatTime'
import { cn } from '@/shared/lib/utils'
import { useIsMobile } from '@/shared/model/use-mobile'
import { TimeDisplay } from '@/features/leaderboards-table/ui/TimeDisplay'

interface LeaderboardViewerBarProps {
  rank: number
  time: number
  rowId: string
}

const VISIBLE_AREA = '-56px 0px -72px 0px'
const VISIBLE_AREA_MOBILE = '0px 0px -72px 0px'

export default function LeaderboardViewerBar({ rank, time, rowId }: LeaderboardViewerBarProps) {
  const t = useTranslations('Index.LeaderboardsPage')
  const [position, setPosition] = useState<'above' | 'visible' | 'below'>('visible')
  const isMobile = useIsMobile()

  useEffect(() => {
    const row = document.getElementById(rowId)
    if (!row) return
    const observer = new IntersectionObserver(
      ([entry]) =>
        setPosition(entry.isIntersecting ? 'visible' : entry.boundingClientRect.top < 100 ? 'above' : 'below'),
      { rootMargin: isMobile ? VISIBLE_AREA_MOBILE : VISIBLE_AREA }
    )
    observer.observe(row)
    return () => observer.disconnect()
  }, [rowId, rank, time, isMobile])

  const jump = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(rowId)?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
  }

  return (
    <div
      className={cn(
        'sticky bottom-0 z-30 -mx-3 border-t glass-60 backdrop-blur-md transition-opacity duration-150 sm:mx-0',
        position === 'visible' && 'invisible opacity-0'
      )}
    >
      <button
        type="button"
        onClick={jump}
        className="flex min-h-16 w-full cursor-pointer items-center gap-3 px-3 text-left outline-none transition-colors hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:bg-foreground/10 sm:gap-4"
      >
        <span className="w-9 shrink-0 text-center font-display text-xl font-semibold leading-none tabular-nums">
          {rank}
        </span>
        <span className="min-w-0 flex-1 truncate text-base font-semibold">{t('you')}</span>
        <TimeDisplay value={formatTime(time)} isRecord={rank === 1} />
        <ChevronDownGlyph className={cn('size-5 shrink-0', position === 'above' && 'rotate-180')} />
      </button>
    </div>
  )
}
