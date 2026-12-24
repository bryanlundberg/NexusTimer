import { Skeleton } from '@/components/ui/skeleton'

export function CubesTabSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-2.5 @2xl/tab:grid-cols-2 @3xl/tab:gap-3">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="surface surface-panel flex flex-col gap-3.5 p-3.5">
          <div className="flex items-center gap-3">
            <Skeleton className="size-11 shrink-0" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3.5 w-24" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {Array.from({ length: 3 }, (_, j) => (
              <div key={j} className="flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-10" />
                <Skeleton className="h-6 w-16 max-w-full" />
              </div>
            ))}
          </div>
          <Skeleton className="h-6 w-full" />
        </div>
      ))}
    </div>
  )
}
