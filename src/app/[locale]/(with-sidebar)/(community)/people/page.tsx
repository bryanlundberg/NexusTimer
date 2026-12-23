'use client'
import * as React from 'react'
import { UserDocument } from '@/entities/user/model/user'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useUsers } from '@/entities/user/model/useUsers'
import { TablePagination } from '@/widgets/people/ui/table-pagination'
import UserCard from '@/widgets/people/ui/user-card'
import UserCardSkeleton from '@/widgets/people/ui/skeletons/user-card-skeleton'
import PeopleEmptyState from '@/widgets/people/ui/PeopleEmptyState'
import { useTranslations } from 'next-intl'
import CoreHeader from '@/shared/ui/core-header/ui/CoreHeader'
import { PageBody } from '@/shared/ui/page-body/PageBody'
import { PullToRefresh } from '@/shared/ui/pull-to-refresh/PullToRefresh'
import PeoplePageHeader from '@/widgets/navigation-header/ui/PeoplePageHeader'
import { useQueryState } from 'nuqs'
import { cn } from '@/shared/lib/utils'

const SKELETON_CARDS = 10

const GRID =
  'grid grid-cols-2 gap-2 transition-opacity duration-150 @xl/people:grid-cols-3 @3xl/people:grid-cols-4 @5xl/people:grid-cols-5'

export default function PeoplePage() {
  const t = useTranslations('Index.NavMain')
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [search] = useQueryState('search')
  const [country] = useQueryState('country')
  const [page] = useQueryState('page')

  const { data, isLoading, mutate } = useUsers({
    name: search || undefined,
    country: country || undefined,
    page: Number(page) || 1
  })

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [page])

  const people: UserDocument[] = data?.events ?? []
  const isRefreshing = isLoading && !!data

  return (
    <ScrollArea ref={scrollRef} className={'max-h-dvh overflow-auto'}>
      <CoreHeader breadcrumbs={[{ label: t('community'), href: '/people' }]} />
      <PullToRefresh scrollerRef={scrollRef} onRefresh={mutate} />
      <PageBody variant="hero" className="@container/people px-3 pb-24 flex flex-col w-full max-w-5xl mx-auto">
        <PeoplePageHeader total={data?.docs} showing={data?.events?.length} />

        <section aria-busy={isLoading} className={cn(GRID, isRefreshing && 'opacity-60')}>
          {!data && isLoading && Array.from({ length: SKELETON_CARDS }, (_, index) => <UserCardSkeleton key={index} />)}

          {people.map((user) => (
            <UserCard key={user._id} user={user} />
          ))}
        </section>

        {(data || !isLoading) && people.length === 0 && <PeopleEmptyState />}

        {data?.pages !== undefined && data.pages > 1 && (
          <div className="mt-4">
            <TablePagination totalPages={data.pages} />
          </div>
        )}
      </PageBody>
    </ScrollArea>
  )
}
