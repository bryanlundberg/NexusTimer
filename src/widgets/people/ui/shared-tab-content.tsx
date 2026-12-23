import { useLocale, useTranslations } from 'next-intl'
import { Link } from '@/shared/config/i18n/navigation'
import { SpinnerGlyph } from '@/components/ui/glyph-icons'
import { Button, buttonVariants } from '@/components/ui/button'
import dayjs from '@/shared/lib/dayjs'
import { SolveListSkeleton } from '@/widgets/people/ui/skeletons/solve-list-skeleton'
import EmptyTabContent from '@/widgets/people/ui/empty-tab-content'
import { SharedSolveCard } from '@/entities/shared-solve/ui/SharedSolveCard'
import type { SharedSolveItem } from '@/entities/shared-solve/model/types'
import type { useUserSharedSolves } from '@/entities/shared-solve/model/useUserSharedSolves'

interface Props {
  user: { _id: string; name: string }
  isCurrentUser: boolean
  shared: ReturnType<typeof useUserSharedSolves>
}

function groupByMonth(items: SharedSolveItem[]) {
  const groups: { key: string; items: SharedSolveItem[] }[] = []
  for (const item of items) {
    const key = dayjs(item.sharedAt).format('YYYY-MM')
    const last = groups[groups.length - 1]
    if (last?.key === key) last.items.push(item)
    else groups.push({ key, items: [item] })
  }
  return groups
}

export default function SharedTabContent({ user, isCurrentUser, shared }: Props) {
  const t = useTranslations('Index.SharedSolves')
  const locale = useLocale()
  const { items, isLoading, isLoadingMore, reachedEnd, loadMore } = shared

  if (isLoading) return <SolveListSkeleton />

  if (items.length === 0) {
    if (!isCurrentUser) return <EmptyTabContent message={t('empty-other', { name: user.name })} />
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="max-w-sm text-sm text-muted-foreground">{t('empty-own')}</p>
        <Link href="/solves" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
          {t('go-to-solves')}
        </Link>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div className="surface surface-panel">
        {groupByMonth(items).map((group) => (
          <section key={group.key} className="flex flex-col border-b border-border/60 last:border-b-0">
            <h3 className="border-b border-border/40 bg-muted/30 px-3.5 py-2.5 text-sm font-semibold first-letter:uppercase">
              {dayjs(`${group.key}-01`).locale(locale).format('MMMM YYYY')}
            </h3>
            {group.items.map((item) => (
              <SharedSolveCard key={item.slug} item={item} />
            ))}
          </section>
        ))}
      </div>

      {!reachedEnd && (
        <Button
          variant="outline"
          size="sm"
          className="h-11 w-full sm:w-auto sm:self-center"
          disabled={isLoadingMore}
          onClick={loadMore}
        >
          {isLoadingMore && <SpinnerGlyph className="size-3.5 animate-spin" />}
          {t('load-more')}
        </Button>
      )}
    </div>
  )
}
