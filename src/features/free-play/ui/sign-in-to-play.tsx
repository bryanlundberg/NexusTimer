import { useTranslations } from 'next-intl'
import { EnterGlyph } from '@/components/ui/glyph-icons'
import { Link } from '@/shared/config/i18n/navigation'
import LobbyMessage from '@/features/free-play/ui/lobby-message'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/shared/lib/utils'

export default function SignInToPlay() {
  const t = useTranslations('Multiplayer')
  const tAuth = useTranslations('Index.Auth')

  return (
    <LobbyMessage title={t('account-required')} description={t('account-required-description')}>
      <Link href="/sign-in" className={cn(buttonVariants(), 'h-12 w-full gap-2 text-base sm:w-auto sm:px-6')}>
        <EnterGlyph className="size-4" />
        {tAuth('sign-in')}
      </Link>
    </LobbyMessage>
  )
}
