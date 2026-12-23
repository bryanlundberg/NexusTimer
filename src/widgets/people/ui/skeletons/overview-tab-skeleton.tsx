import { Skeleton } from '@/components/ui/skeleton'

export function OverviewTabSkeleton() {
  return (
    <div className="flex flex-col">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 border-b border-border/50 py-3">
          <Skeleton className="size-7 shrink-0" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-3.5 w-24" />
          </div>
          <Skeleton className="h-9 w-16" />
          <Skeleton className="h-9 w-18" />
        </div>
      ))}
    </div>
  )
}
