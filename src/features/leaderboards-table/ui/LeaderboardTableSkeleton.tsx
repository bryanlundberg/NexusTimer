'use client'

import { Skeleton } from '@/components/ui/skeleton'

interface LeaderboardTableSkeletonProps {
  rows?: number
  podium?: boolean
}

export default function LeaderboardTableSkeleton({ rows = 10, podium = true }: LeaderboardTableSkeletonProps) {
  return (
    <div className="space-y-2">
      {podium && (
        <div className="grid grid-cols-3 items-end gap-1.5 sm:gap-3">
          <Skeleton className="h-48" />
          <Skeleton className="h-60" />
          <Skeleton className="h-44" />
        </div>
      )}
      <div className="divide-y divide-border/60">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex min-h-16 items-center gap-3 py-2">
            <Skeleton className="h-5 w-9 shrink-0" />
            <Skeleton className="size-10 shrink-0 rounded-full" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="ml-auto h-6 w-16" />
          </div>
        ))}
      </div>
    </div>
  )
}
