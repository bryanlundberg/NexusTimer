import { Skeleton } from '@/components/ui/skeleton'

const MEDAL_SHAPE = '[clip-path:polygon(50%_0,93%_25%,93%_75%,50%_100%,7%_75%,7%_25%)]'

export function AchievementsTabSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-5 @2xl/tab:flex-row @2xl/tab:items-center @2xl/tab:justify-between @2xl/tab:gap-10">
        <div className="flex flex-1 flex-col gap-2.5 @2xl/tab:max-w-80">
          <Skeleton className="h-5 w-52" />
          <Skeleton className="h-2 w-full" />
        </div>
        <div className="grid grid-cols-5 gap-2 @2xl/tab:gap-5">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 py-0.5">
              <Skeleton className={`size-10 ${MEDAL_SHAPE}`} />
              <Skeleton className="h-5 w-6" />
              <Skeleton className="h-3.5 w-12" />
            </div>
          ))}
        </div>
      </div>
      <Skeleton className="h-9 w-full sm:w-76" />
      <div className="flex flex-col gap-3">
        <div className="border-b border-border/60 pb-2">
          <Skeleton className="h-6 w-36" />
        </div>
        <div className="grid grid-cols-3 gap-x-1 gap-y-2 @lg/tab:grid-cols-4 @2xl/tab:grid-cols-5 @4xl/tab:grid-cols-6">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 py-3">
              <Skeleton className={`size-20 @2xl/tab:size-22 ${MEDAL_SHAPE}`} />
              <Skeleton className="mt-1 h-3.5 w-20" />
              <Skeleton className="h-3.5 w-14" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
