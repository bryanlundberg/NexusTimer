import type * as React from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { BackButton } from '@/shared/ui/back-bar/BackButton'
import { ProfileAsideSkeleton } from '@/shared/ui/skeletons/profile-aside-skeleton'

/** Matches CoreHeader: sticky 12-height bar. */
export function CoreHeaderSkeleton() {
  return (
    <div className="w-full max-md:hidden">
      <div className="h-12 border-b px-2 flex items-center gap-2">
        <Skeleton className="size-8 shrink-0" />
        <div className="h-4 w-px bg-border shrink-0" />
        <Skeleton className="h-3.5 w-16" />
        <span className="text-border/60">/</span>
        <Skeleton className="h-3.5 w-28" />
      </div>
    </div>
  )
}

export function HeroBannerSkeleton() {
  return (
    <div className="relative flex w-full min-w-0 flex-col items-center gap-4 px-4 pt-8 pb-5 md:px-6 @2xl/profile:flex-row @2xl/profile:items-start @2xl/profile:gap-6 @2xl/profile:pt-10">
      <BackButton href="/people" className="absolute top-2 left-2 md:hidden" />
      <Skeleton className="size-28 shrink-0 rounded-full @2xl/profile:size-36" />
      <div className="flex w-full min-w-0 flex-1 flex-col items-center gap-2 @2xl/profile:items-start">
        <Skeleton className="h-8 w-48 max-w-full @2xl/profile:w-64" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-56 max-w-full" />
        <Skeleton className="mt-2 h-11 w-full max-w-md @2xl/profile:w-40" />
      </div>
    </div>
  )
}

export function BadgesStripSkeleton() {
  return (
    <div className="flex w-full flex-col gap-1 px-4 pt-4 md:px-6">
      <div className="flex min-h-10 items-center">
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="flex gap-2.5 overflow-hidden py-1.5">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton
            key={i}
            className="size-16 shrink-0 [clip-path:polygon(50%_0,93%_25%,93%_75%,50%_100%,7%_75%,7%_25%)]"
          />
        ))}
      </div>
    </div>
  )
}

export function TabsNavSkeleton() {
  return (
    <div className="mt-3 flex h-15 items-center gap-6 overflow-hidden border-b border-border/60 px-7 md:px-9">
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-4 w-20 shrink-0" />
      ))}
    </div>
  )
}

export default function PeopleSkeleton({ tabSkeleton }: { tabSkeleton: React.ReactNode }) {
  return (
    <div className="flex flex-col grow">
      <CoreHeaderSkeleton />
      <div className="@container/profile w-full max-w-6xl mx-auto">
        <div className="flex flex-col @5xl/profile:grid @5xl/profile:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="flex min-w-0 flex-col">
            <HeroBannerSkeleton />
            <div className="grid grid-cols-2 gap-2.5 px-4 md:px-6 @lg/profile:grid-cols-4 @5xl/profile:hidden">
              {Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="surface surface-panel flex flex-col gap-1.5 p-3.5">
                  <Skeleton className="h-7 w-20" />
                  <Skeleton className="h-3.5 w-16" />
                </div>
              ))}
            </div>
            <div className="@5xl/profile:hidden">
              <BadgesStripSkeleton />
            </div>
            <TabsNavSkeleton />
            <div className="px-4 md:px-6 py-0">{tabSkeleton}</div>
          </div>
          <ProfileAsideSkeleton className="hidden self-start @5xl/profile:flex" />
        </div>
      </div>
    </div>
  )
}
