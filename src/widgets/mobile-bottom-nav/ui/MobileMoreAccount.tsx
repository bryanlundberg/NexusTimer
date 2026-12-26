import type { Ref } from 'react'
import { useTranslations } from 'next-intl'
import { ArrowLeftGlyph } from '@/components/ui/glyph-icons'
import { resolvePresenceDisplay, usePresence } from '@/features/presence/model/usePresence'
import { useBackupProgress } from '@/shared/model/backup/useBackupProgress'
import type { MoreUser } from '@/widgets/mobile-bottom-nav/model/useMoreUser'
import { NavUserContent } from '@/widgets/sidebar/ui/nav-user-content'
import { NavUserSheetItem } from '@/widgets/sidebar/ui/nav-user-sheet-item'

interface MobileMoreAccountProps {
  user: MoreUser
  onBack: () => void
  backRef: Ref<HTMLButtonElement>
}

export function MobileMoreAccount({ user, onBack, backRef }: MobileMoreAccountProps) {
  const t = useTranslations('Index.NavMain')
  const presence = resolvePresenceDisplay(usePresence(user.id))

  return (
    <div className="flex h-full flex-col">
      <button
        ref={backRef}
        type="button"
        onClick={onBack}
        className="flex h-12 shrink-0 items-center gap-3 border-b px-3 text-left text-base font-semibold outline-none active:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/60"
      >
        <ArrowLeftGlyph className="size-5 shrink-0" />
        {t('more')}
      </button>
      <div className="min-h-0 flex-1">
        <NavUserContent user={user} Item={NavUserSheetItem} presence={presence} {...useBackupProgress()} />
      </div>
    </div>
  )
}
