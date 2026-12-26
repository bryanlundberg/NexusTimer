'use client'

import { useState } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { useTranslations } from 'next-intl'
import { CloseGlyph } from '@/components/ui/glyph-icons'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import type { UserDocument } from '@/entities/user/model/user'
import { cn } from '@/shared/lib/utils'
import { useBackDismiss } from '@/shared/model/useBackDismiss'
import { LastTurn } from './LastTurn'
import { ThankYou } from './ThankYou'
import styles from './celebration.module.css'

interface PlusCelebrationProps {
  user: UserDocument
  styled: StyledProfile
  onClose: () => void
}

export function PlusCelebration({ user, styled, onClose }: PlusCelebrationProps) {
  const t = useTranslations('Index.Inputs')
  const [isOpened, setIsOpened] = useState(false)
  const dialog = useBackDismiss({ open: true, onOpenChange: (next) => !next && onClose() })
  const { plastic, color } = styled.style

  return (
    <DialogPrimitive.Root {...dialog}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          style={styleTokens(plastic, color)}
          className={cn('fixed inset-0 z-50 overflow-hidden bg-background text-foreground outline-none', styles.scene)}
        >
          {isOpened ? (
            <ThankYou user={user} styled={styled} onClose={onClose} />
          ) : (
            <LastTurn onOpen={() => setIsOpened(true)} />
          )}
          <DialogPrimitive.Close
            aria-label={t('close')}
            className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 grid size-12 cursor-pointer place-items-center bg-background/80 transition-transform outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-90"
          >
            <CloseGlyph className="size-5" />
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
