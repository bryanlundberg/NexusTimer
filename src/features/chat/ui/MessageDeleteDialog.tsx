'use client'

import { useTranslations } from 'next-intl'
import { buttonVariants } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import type { DeleteScope } from '@/entities/chat/model/types'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  canDeleteForEveryone: boolean
  onDelete: (scope: DeleteScope) => void
}

export function MessageDeleteDialog({ open, onOpenChange, canDeleteForEveryone, onDelete }: Props) {
  const t = useTranslations('Index.ChatPage')

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('delete-message')}</AlertDialogTitle>
          <AlertDialogDescription>
            {t(canDeleteForEveryone ? 'delete-message-hint' : 'delete-message-hint-mine')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
          <AlertDialogAction className={buttonVariants({ variant: 'secondary' })} onClick={() => onDelete('me')}>
            {t('delete-for-me')}
          </AlertDialogAction>
          {canDeleteForEveryone && (
            <AlertDialogAction className={buttonVariants({ variant: 'destructive' })} onClick={() => onDelete('all')}>
              {t('delete-for-everyone')}
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
