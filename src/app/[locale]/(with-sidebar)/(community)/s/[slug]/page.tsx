'use client'

import { profilePath } from '@nexustimer/contracts'
import { useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { Link, useRouter } from '@/shared/config/i18n/navigation'
import { useLocale, useTranslations } from 'next-intl'
import {
  CalendarGlyph,
  CopyGlyph,
  LayersGlyph,
  LinkOffGlyph,
  ReloadGlyph,
  ShareGlyph,
  BoltGlyph
} from '@/components/ui/glyph-icons'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { QaMoreIcon } from '@/components/ui/quick-action-icons'
import { ScrollArea } from '@/components/ui/scroll-area'
import CoreHeader from '@/shared/ui/core-header/ui/CoreHeader'
import { PageBody } from '@/shared/ui/page-body/PageBody'
import { PullToRefresh } from '@/shared/ui/pull-to-refresh/PullToRefresh'
import { CategoryBadge } from '@/shared/ui/category-badge/CategoryBadge'
import ScrambleDisplay from '@/shared/ui/scramble-display/ui/ScrambleDisplay'
import SharedSolveSkeleton from '@/shared/ui/skeletons/shared-solve-skeleton'
import formatTime from '@/shared/lib/formatTime'
import { formatTps } from '@/shared/lib/formatTps'
import dayjs from '@/shared/lib/dayjs'
import { tryAnalyzeSolution } from '@/shared/lib/tryAnalyzeSolution'
import { cn } from '@/shared/lib/utils'
import { useSharedSolve } from '@/entities/shared-solve/model/useSharedSolve'
import { useRouteSegment } from '@/shared/model/useRouteSegment'
import { useIsFinePointer } from '@/shared/model/use-fine-pointer'
import { SolveBreakdown } from '@/features/manage-solves/ui/SolveBreakdown'
import { phaseMarkers } from '@/features/replay-solve-details/model/useReplaySolveDetails'
import { Stat } from '@/features/replay-solve-details/ui/Stat'
import { useSharedSolveActions } from '@/features/share-solve/model/useSharedSolveActions'
import { sharedSolveUrl } from '@/features/share-solve/api/sharedSolvesApi'
import { PeopleTabs } from '@/widgets/people/model/types'
import EmptyTabContent from '@/widgets/people/ui/empty-tab-content'

const RealtimeReplayPlayer = dynamic(
  () => import('@/features/solve-replay/ui/RealtimeReplayPlayer').then((m) => m.RealtimeReplayPlayer),
  { ssr: false }
)

export default function SharedSolvePage() {
  const slug = useRouteSegment('/s')
  const t = useTranslations('Index.SharedSolves')
  const tNav = useTranslations('Index.NavMain')
  const tTooltips = useTranslations('Index.tooltips')
  const tSolves = useTranslations('Index.SolvesPage')
  const locale = useLocale()
  const isFinePointer = useIsFinePointer()
  const { data: solve, isLoading, mutate } = useSharedSolve(slug)
  const { unshare, pending } = useSharedSolveActions()
  const router = useRouter()
  const scrollRef = useRef<HTMLDivElement>(null)

  const [visualization, setVisualization] = useState<'2D' | '3D'>('2D')

  if (isLoading) return <SharedSolveSkeleton />

  if (!solve) {
    return (
      <div className="flex flex-col">
        <CoreHeader breadcrumbs={[{ label: tNav('people'), href: '/people' }]} />
        <EmptyTabContent message={t('not-found')} />
      </div>
    )
  }

  const replay = solve.replay?.moves.length ? solve.replay : null
  const analysis = replay ? tryAnalyzeSolution(replay.moves) : null
  const markers = phaseMarkers(analysis)
  const tps = analysis?.tps != null ? formatTps(analysis.tps) : null
  const profileHref = profilePath(solve.author._id, solve.author.username)
  const solvedDate = dayjs(solve.solvedAt).locale(locale)

  const handleUnshare = async () => {
    if (await unshare(solve.slug)) router.replace(`${profileHref}?tab=${PeopleTabs.SHARED}`)
  }

  const handleCopyScramble = async () => {
    try {
      await navigator.clipboard.writeText(solve.scramble)
      toast.success(t('scramble-copied'))
    } catch {
      toast.error(t('errors.generic'))
    }
  }

  const nativeShare = isFinePointer === false && 'share' in navigator

  const handleShare = async () => {
    const url = sharedSolveUrl(solve.slug)
    if (nativeShare) {
      try {
        await navigator.share({ title: t('breadcrumb'), url })
      } catch (error) {
        if ((error as Error).name !== 'AbortError') toast.error(t('errors.generic'))
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      toast.success(t('link-copied'))
    } catch {
      toast.error(t('errors.generic'))
    }
  }

  return (
    <ScrollArea ref={scrollRef} className="max-h-dvh overflow-auto">
      <CoreHeader
        breadcrumbs={[
          { label: tNav('people'), href: '/people' },
          { label: solve.author.name, href: profileHref },
          { label: t('breadcrumb'), href: `/s/${solve.slug}` }
        ]}
      />
      <PullToRefresh scrollerRef={scrollRef} onRefresh={mutate} />

      <PageBody variant="hero" className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 pb-12">
        <div className="flex items-center justify-between gap-3">
          <Link href={profileHref} className="flex min-w-0 items-center gap-3">
            <Avatar className="size-10">
              <AvatarImage src={solve.author.image} alt={solve.author.name} />
              <AvatarFallback>{solve.author.name.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-semibold hover:underline">{solve.author.name}</span>
              <span className="text-xs text-muted-foreground">
                {t('shared-ago', { ago: dayjs(solve.sharedAt).locale(locale).fromNow() })}
              </span>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-9 min-w-9 text-muted-foreground"
              aria-label={nativeShare ? tSolves('share') : t('copy-link')}
              onClick={handleShare}
              data-testid="shared-solve-share-button"
            >
              <ShareGlyph className="size-4" />
            </Button>

            {solve.isOwner && (
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-9 min-w-9 text-muted-foreground"
                    aria-label={tTooltips('more-actions')}
                    data-testid="shared-solve-more-button"
                  >
                    <QaMoreIcon className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    data-testid="shared-solve-unshare-button"
                    disabled={pending}
                    onSelect={handleUnshare}
                    className="text-destructive focus:text-destructive"
                  >
                    <LinkOffGlyph className="mr-2 size-3" /> {t('unshare')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        <section className="flex flex-col items-center gap-3 text-center">
          <CategoryBadge category={solve.puzzle} />
          <h1 className="font-mono text-6xl font-bold tabular-nums tracking-tight sm:text-7xl">
            {solve.dnf ? 'DNF' : formatTime(solve.time)}
            {solve.plus2 && !solve.dnf && <span className="align-top text-2xl text-destructive">+2</span>}
          </h1>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <CalendarGlyph className="size-3" />
            {solvedDate.format('ll')} · {solvedDate.format('HH:mm')}
          </span>
        </section>

        {analysis && (
          <section className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2">
              <Stat icon={<ReloadGlyph className="size-3" />} label={t('moves')} value={analysis.turnCount} />
              <Stat icon={<BoltGlyph className="size-3" />} label={t('tps')} value={tps ?? '—'} />
              <Stat icon={<LayersGlyph className="size-3" />} label={t('method')} value={analysis.method ?? '—'} />
            </div>
            <SolveBreakdown analysis={analysis} totalMs={solve.time} />
          </section>
        )}

        {replay && (
          <section className="flex justify-center">
            <RealtimeReplayPlayer replay={replay} markers={markers} movesLabel={t('moves')} />
          </section>
        )}

        <section className="flex flex-col items-center gap-3">
          <div className="relative w-full px-8">
            <p className="select-all break-words text-center font-mono text-sm leading-relaxed text-muted-foreground">
              {solve.scramble}
            </p>
            <button
              type="button"
              aria-label={t('copy-scramble')}
              onClick={handleCopyScramble}
              className="absolute right-0 top-0 border p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <CopyGlyph className="size-3.5" />
            </button>
          </div>
          {!replay && (
            <>
              <div className="surface surface-well p-3">
                <ScrambleDisplay
                  show
                  scramble={solve.scramble}
                  event={solve.puzzle}
                  visualization={visualization}
                  className={cn(
                    'flex items-center justify-center',
                    visualization === '2D' ? 'h-32 w-44 sm:h-36 sm:w-52' : 'size-36 sm:size-40'
                  )}
                />
              </div>
              <div className="inline-flex overflow-hidden border text-[10px] font-medium">
                {(['2D', '3D'] as const).map((v, i) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVisualization(v)}
                    className={cn(
                      'px-4 py-1 transition-colors',
                      i > 0 && 'border-l',
                      visualization === v ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-muted'
                    )}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
      </PageBody>
    </ScrollArea>
  )
}
