import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/ui/button'
import { SpinnerGlyph } from '@/components/ui/glyph-icons'
import { Link } from '@/shared/config/i18n/navigation'
import { cn } from '@/shared/lib/utils'

export default function RoomConnecting() {
  const t = useTranslations('Multiplayer')

  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-6 px-4">
      <p role="status" className="flex items-center gap-2.5 text-base text-muted-foreground">
        <SpinnerGlyph aria-hidden className="size-5 animate-spin" />
        {t('join-private-room.joining')}
      </p>
      <Link href="/free-play" className={cn(buttonVariants({ variant: 'outline' }), 'h-11')}>
        {t('back-to-lobby')}
      </Link>
    </div>
  )
}
