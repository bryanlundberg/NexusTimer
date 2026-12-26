import type { Ref } from 'react'
import { useTranslations } from 'next-intl'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ChevronRightGlyph } from '@/components/ui/glyph-icons'
import { resolvePresenceDisplay, usePresence } from '@/features/presence/model/usePresence'
import { PresenceDot } from '@/features/presence/ui/PresenceDot'
import { useBackupProgress } from '@/shared/model/backup/useBackupProgress'
import { triggerHaptic } from '@/shared/model/useHaptics'
import type { MoreUser } from '@/widgets/mobile-bottom-nav/model/useMoreUser'
import { BackupRing } from '@/widgets/sidebar/ui/backup-ring'

interface MobileMoreAccountRowProps {
  user: MoreUser
  onOpen: () => void
  ref?: Ref<HTMLButtonElement>
}

export function MobileMoreAccountRow({ user, onOpen, ref }: MobileMoreAccountRowProps) {
  const t = useTranslations('Index.NavMain')
  const { percent, isLast } = useBackupProgress()
  const presence = resolvePresenceDisplay(usePresence(user.id))

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => {
        triggerHaptic()
        onOpen()
      }}
      className="flex min-h-16 w-full items-center gap-3 border border-border/60 bg-foreground/5 px-3 py-2 text-left outline-none transition-transform active:scale-[0.98] active:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring/60"
    >
      <BackupRing percent={percent} isLast={isLast} className="size-12">
        <Avatar className="size-10 rounded-full">
          <AvatarImage className="object-cover" src={user.avatar} alt="" />
          <AvatarFallback className="rounded-full text-sm font-semibold">
            {user.name.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <span className="pointer-events-none absolute right-0 bottom-0 rounded-full bg-popover p-0.5">
          <PresenceDot state={presence} className="size-2.5" />
        </span>
      </BackupRing>
      <span className="grid min-w-0 flex-1 leading-tight">
        <span className="truncate font-display text-base font-semibold tracking-tight">{user.name}</span>
        <span className="truncate text-[13px] text-muted-foreground">{t('account')}</span>
      </span>
      <ChevronRightGlyph className="size-5 shrink-0 text-muted-foreground" />
    </button>
  )
}
