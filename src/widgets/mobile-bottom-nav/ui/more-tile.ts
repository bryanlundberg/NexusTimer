import { cn } from '@/shared/lib/utils'

export const moreTile = (active = false) =>
  cn(
    'relative flex min-h-24 w-full min-w-0 flex-col items-center justify-center gap-2 border px-1.5 py-3 text-center outline-none transition-transform active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring/60',
    '[@media(max-height:740px)]:min-h-20 [@media(max-height:740px)]:gap-1.5 [@media(max-height:740px)]:py-1.5',
    active
      ? 'border-foreground/60 bg-foreground/15 text-foreground'
      : 'border-border/60 bg-foreground/5 text-foreground active:bg-foreground/10'
  )

export const MORE_TILE_LABEL = 'max-w-full text-[13px] leading-tight font-medium text-balance break-words'
