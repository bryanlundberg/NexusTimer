import { BackButton } from '@/shared/ui/back-bar/BackButton'

interface BackBarProps {
  href: string
  title?: string
}

export function BackBar({ href, title }: BackBarProps) {
  return (
    <div className="flex h-12 shrink-0 items-center gap-1 pr-3 md:hidden">
      <BackButton href={href} />
      {title && <span className="min-w-0 truncate text-base font-semibold">{title}</span>}
    </div>
  )
}
