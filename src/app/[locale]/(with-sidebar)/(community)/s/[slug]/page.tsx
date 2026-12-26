'use client'

import { profilePath } from '@nexustimer/contracts'
import { useRef } from 'react'
import dynamic from 'next/dynamic'
import { Link, useRouter } from '@/shared/config/i18n/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { LinkOffGlyph, ShareGlyph } from '@/components/ui/glyph-icons'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button, buttonVariants } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { QaMoreIcon } from '@/components/ui/quick-action-icons'
import { ScrollArea } from '@/components/ui/scroll-area'
import { BackBar } from '@/shared/ui/back-bar/BackBar'
import CoreHeader from '@/shared/ui/core-header/ui/CoreHeader'
import { PageBody } from '@/shared/ui/page-body/PageBody'
import { PullToRefresh } from '@/shared/ui/pull-to-refresh/PullToRefresh'
import { CategoryBadge } from '@/shared/ui/category-badge/CategoryBadge'
import SharedSolveSkeleton from '@/shared/ui/skeletons/shared-solve-skeleton'
import formatTime from '@/shared/lib/formatTime'
import { formatTps } from '@/shared/lib/formatTps'
import dayjs from '@/shared/lib/dayjs'
import { tryAnalyzeSolution } from '@/shared/lib/tryAnalyzeSolution'
import { useSharedSolve } from '@/entities/shared-solve/model/useSharedSolve'
import { useRouteSegment } from '@/shared/model/useRouteSegment'
import { useIsFinePointer } from '@/shared/model/use-fine-pointer'
import { phaseMarkers } from '@/features/replay-solve-details/model/useReplaySolveDetails'
import { SolveStats } from '@/features/replay-solve-details/ui/SolveStats'
import SharedScramble from '@/features/share-solve/ui/SharedScramble'
import SharedScrambleImage from '@/features/share-solve/ui/SharedScrambleImage'
import CreateAccountLink from '@/features/share-solve/ui/CreateAccountLink'
import LoadError from '@/shared/ui/load-error/LoadError'
import { useIsMobile } from '@/shared/model/use-mobile'
import { useSharedSolveActions } from '@/features/share-solve/model/useSharedSolveActions'
import { sharedSolveUrl } from '@/features/share-solve/api/sharedSolvesApi'
import { PeopleTabs } from '@/widgets/people/model/types'

const RealtimeReplayPlayer = dynamic(
  () => import('@/features/solve-replay/ui/RealtimeReplayPlayer').then((m) => m.RealtimeReplayPlayer),
  { ssr: false }
)

export default function SharedSolvePage() {
  const slug = useRouteSegment('/s')
  const t = useTranslations('Index.SharedSolves')
  const tNav = useTranslations('Index.NavMain')
  const tTooltips = useTranslations('Index.tooltips')
  const tOffline = useTranslations('Index.Offline')
  const tSolves = useTranslations('Index.SolvesPage')
  const locale = useLocale()
  const isFinePointer = useIsFinePointer()
  const isMobile = useIsMobile()
  const { data: solve, isLoading, isError, mutate } = useSharedSolve(slug)
  const { unshare, pending } = useSharedSolveActions()
  const router = useRouter()
  const scrollRef = useRef<HTMLDivElement>(null)

  if (isLoading) return <SharedSolveSkeleton />

  if (!solve) {
    return (
      <div className="flex flex-col">
        <CoreHeader breadcrumbs={[{ label: tNav('people'), href: '/people' }]} />
        <BackBar href="/people" title={t('breadcrumb')} />
        {isError ? (
          <LoadError onRetry={() => void mutate()} />
        ) : (
          <div className="flex flex-col items-start gap-4 p-4">
            <p className="text-lg font-semibold">{t('not-found')}</p>
            <Link href="/app" className={buttonVariants({ size: 'lg' })}>
              {tOffline('back')}
            </Link>
          </div>
        )}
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
      <BackBar href={profileHref} title={t('breadcrumb')} />
      <PullToRefresh scrollerRef={scrollRef} onRefresh={mutate} />

      <PageBody
        variant="data"
        className="mx-auto grid w-full max-w-6xl gap-x-12 gap-y-6 px-4 pb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:pt-8"
      >
        <div className="flex flex-col gap-4 lg:col-start-2">
          <div className="flex items-center justify-between gap-3">
            <Link href={profileHref} className="flex min-h-11 min-w-0 items-center gap-3 active:opacity-70">
              <Avatar className="size-11">
                <AvatarImage src={solve.author.image} alt={solve.author.name} />
                <AvatarFallback>{solve.author.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-base font-semibold hover:underline">{solve.author.name}</span>
                <span className="text-sm">
                  {t('shared-ago', { ago: dayjs(solve.sharedAt).locale(locale).fromNow() })}
                </span>
              </div>
            </Link>

            <div className="flex shrink-0 items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="size-11 p-0"
                aria-label={nativeShare ? tSolves('share') : t('copy-link')}
                onClick={handleShare}
                data-testid="shared-solve-share-button"
              >
                <ShareGlyph className="size-5" />
              </Button>

              {solve.isOwner && (
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="size-11 p-0"
                      aria-label={tTooltips('more-actions')}
                      data-testid="shared-solve-more-button"
                    >
                      <QaMoreIcon className="size-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      data-testid="shared-solve-unshare-button"
                      disabled={pending}
                      onSelect={handleUnshare}
                      className="text-destructive focus:text-destructive"
                    >
                      <LinkOffGlyph className="mr-2 size-4" /> {t('unshare')}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-display text-7xl leading-none font-bold tracking-tight tabular-nums">
              {solve.dnf ? 'DNF' : formatTime(solve.time)}
              {solve.plus2 && !solve.dnf && <span className="ms-1 align-top text-2xl text-destructive">+2</span>}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base">
              <CategoryBadge category={solve.puzzle} className="h-7 px-2 text-sm text-foreground" />
              {solvedDate.format('ll')}, {solvedDate.format('LT')}
            </div>
          </div>

          {analysis && (
            <SolveStats
              items={[
                { label: t('moves'), value: analysis.turnCount },
                { label: t('tps'), value: tps ?? '—' },
                { label: t('method'), value: analysis.method ?? '—' }
              ]}
            />
          )}
        </div>

        {replay ? (
          <RealtimeReplayPlayer
            split
            replay={replay}
            markers={markers}
            movesLabel={t('moves')}
            size={isMobile ? 300 : 440}
          />
        ) : (
          <SharedScrambleImage scramble={solve.scramble} puzzle={solve.puzzle} />
        )}

        <div className="flex flex-col gap-6 lg:col-start-2">
          <SharedScramble scramble={solve.scramble} />
          <CreateAccountLink />
        </div>
      </PageBody>
    </ScrollArea>
  )
}
