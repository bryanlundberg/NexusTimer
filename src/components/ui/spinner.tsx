// @ts-nocheck
import { SpinnerGlyph } from '@/components/ui/glyph-icons'

import { cn } from '@/shared/lib/utils'

function Spinner({ className, ...props }: React.ComponentProps<'svg'>) {
  return <SpinnerGlyph role="status" aria-label="Loading" className={cn('size-4 animate-spin', className)} {...props} />
}

export { Spinner }
