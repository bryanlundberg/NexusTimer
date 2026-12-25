import { useId } from 'react'
import { useTranslations } from 'next-intl'
import { Switch } from '@/components/ui/switch'
import { useProfileStyleStore } from '@/entities/profile-style/model/useProfileStyleStore'
import { cn } from '@/shared/lib/utils'

const isDevelopment = process.env.NODE_ENV === 'development'

export function CommunityPreviewSwitch({ className }: { className?: string }) {
  const t = useTranslations('Index.ProfileStyle')
  const id = useId()
  const community = useProfileStyleStore((state) => state.community)
  const setCommunity = useProfileStyleStore((state) => state.setCommunity)

  if (!isDevelopment) return null

  return (
    <label
      htmlFor={id}
      className={cn('flex cursor-pointer items-center gap-4 border-t border-border/60 pt-4', className)}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-medium">{t('community')}</span>
        <span className="text-[13px] leading-snug text-muted-foreground">{t('community-description')}</span>
      </span>
      <Switch id={id} checked={community} onCheckedChange={setCommunity} />
    </label>
  )
}
