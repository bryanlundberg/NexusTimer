'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import { cn } from '@/shared/lib/utils'
import { TRAINER_TARGET_OPTIONS } from '@/features/trainer/lib/constants'

interface TrainerEditTargetModalProps {
  initial: number
  onApply: (next: number) => void
  options?: readonly number[]
  description?: string
}

export default function TrainerEditTargetModal({
  initial,
  onApply,
  options = TRAINER_TARGET_OPTIONS,
  description
}: TrainerEditTargetModalProps) {
  const t = useTranslations('Index.TrainerPage.editTargetModal')
  const [value, setValue] = useState<number>(initial)
  const { close } = useOverlayStore()

  const handleApply = () => {
    onApply(value)
    close()
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{t('title')}</DialogTitle>
        <DialogDescription>{description ?? t('description')}</DialogDescription>
      </DialogHeader>

      <div className={cn('grid gap-2', options.length > 5 ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-5')}>
        {options.map((seconds) => {
          const active = value === seconds
          return (
            <button
              key={seconds}
              type="button"
              onClick={() => setValue(seconds)}
              data-selected={active ? 'true' : undefined}
              className={cn(
                'surface surface-sm flex cursor-pointer flex-col items-center justify-center gap-0.5 p-3 focus:outline-none',
                active && 'text-primary'
              )}
            >
              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                {t('under')}
              </span>
              <span className="font-mono font-bold text-lg tabular-nums">&lt;{seconds}s</span>
            </button>
          )
        })}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={close}>
          {t('cancel')}
        </Button>
        <Button type="button" onClick={handleApply}>
          {t('apply')}
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
