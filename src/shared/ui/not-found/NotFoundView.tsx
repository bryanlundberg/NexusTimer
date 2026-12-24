import { buttonVariants } from '@/components/ui/button'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'
import { StatusView } from '@/shared/ui/status-view/StatusView'

interface NotFoundViewProps {
  title: string
  description: string
  timer: string
  home: string
}

export function NotFoundView({ title, description, timer, home }: NotFoundViewProps) {
  return (
    <StatusView nexi="oops" title={title} description={description}>
      <Link href="/app" className={cn(buttonVariants({ size: 'lg' }), 'h-12 w-full text-base')}>
        {timer}
      </Link>
      <Link href="/" className={cn(buttonVariants({ variant: 'ghost', size: 'lg' }), 'h-12 w-full text-base')}>
        {home}
      </Link>
    </StatusView>
  )
}
