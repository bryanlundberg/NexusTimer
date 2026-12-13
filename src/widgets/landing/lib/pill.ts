const base =
  'inline-flex min-h-11 py-2 max-w-full items-center justify-center gap-2 rounded-full px-5 text-center text-sm font-medium leading-tight transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:min-h-12 md:px-6 md:text-base'

export const pillSolid = `${base} bg-primary text-primary-foreground hover:bg-primary/95`
export const pillInverse = `${base} bg-foreground text-background hover:bg-foreground/88`
export const pillGhost = `${base} border border-border bg-background/40 text-foreground backdrop-blur-sm hover:bg-foreground/8`
export const pillSmall = 'min-h-10 px-4 md:min-h-10 md:min-w-26 md:px-5 md:text-sm'
