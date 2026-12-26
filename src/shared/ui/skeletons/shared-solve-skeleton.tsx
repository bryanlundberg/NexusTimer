import { Skeleton } from '@/components/ui/skeleton'
import { CoreHeaderSkeleton } from '@/shared/ui/skeletons/people-skeleton'

export default function SharedSolveSkeleton() {
  return (
    <div aria-hidden className="flex grow flex-col">
      <CoreHeaderSkeleton />
      <div className="h-12 shrink-0 md:hidden" />
      <div className="mx-auto grid w-full max-w-6xl gap-x-12 gap-y-6 px-4 pt-3 pb-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:pt-8">
        <div className="flex flex-col gap-4 lg:col-start-2">
          <div className="flex items-center gap-3">
            <Skeleton className="size-11 shrink-0 rounded-full" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3.5 w-24" />
            </div>
          </div>
          <Skeleton className="h-18 w-56" />
          <Skeleton className="h-6 w-44" />
        </div>
        <Skeleton className="mx-auto aspect-square w-full max-w-72 lg:col-start-1 lg:row-span-4 lg:row-start-1 lg:max-w-[27rem]" />
      </div>
    </div>
  )
}
