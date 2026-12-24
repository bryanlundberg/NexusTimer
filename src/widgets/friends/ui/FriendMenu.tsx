'use client'

import { useTranslations } from 'next-intl'
import { EllipsisVerticalGlyph, UserMinusGlyph } from '@/components/ui/glyph-icons'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'

interface FriendMenuProps {
  name: string
  disabled: boolean
  onRemove: () => void
}

export function FriendMenu({ name, disabled, onRemove }: FriendMenuProps) {
  const t = useTranslations('Index.FriendsPage')

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className="pointer-coarse:size-11"
          aria-label={`${t('more-actions')}: ${name}`}
          disabled={disabled}
        >
          <EllipsisVerticalGlyph className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem variant="destructive" onSelect={onRemove} className="pointer-coarse:min-h-11">
          <UserMinusGlyph className="size-4" />
          {t('remove-friend')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
