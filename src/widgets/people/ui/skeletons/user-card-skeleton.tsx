import { Skeleton } from '@/components/ui/skeleton'

export default function UserCardSkeleton() {
  return (
    <div className="surface surface-panel flex flex-col items-center px-3 pt-6 pb-3">
      <Skeleton className="size-20 rounded-full" />
      <Skeleton className="mt-3 h-5 w-24 max-w-full" />
      <Skeleton className="mt-1.5 h-4 w-20 max-w-full" />
      <Skeleton className="mt-3.5 h-10 w-full pointer-coarse:h-11" />
    </div>
  )
}
