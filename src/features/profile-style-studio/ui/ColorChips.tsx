import { ACCENT_VARS } from '@/entities/profile-style/lib/shades'
import { cn } from '@/shared/lib/utils'

export function ColorChips({ className }: { className?: string }) {
  return (
    <span className="flex gap-1">
      {ACCENT_VARS.map((accent) => (
        <span
          key={accent}
          style={{ backgroundColor: `var(${accent})` }}
          className={cn(
            '[clip-path:polygon(0_0,100%_0,100%_calc(100%-5px),calc(100%-5px)_100%,0_100%)] max-sm:last:hidden',
            className
          )}
        />
      ))}
    </span>
  )
}
