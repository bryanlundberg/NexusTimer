'use client'

import { useState } from 'react'
import { useSession } from '@/shared/model/useSession'
import { useTranslations } from 'next-intl'
import { DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useOverlayStore } from '@/shared/model/overlay-store/useOverlayStore'
import { useFeedbackDraft } from '@/features/feedback/model/useFeedbackDraft'
import { Nexi, type NexiState } from '@/shared/ui/nexi'
import { MailCheckGlyph } from '@/components/ui/glyph-icons'
import { cn } from '@/shared/lib/utils'

const RATING_NEXI = [
  { value: 1, state: 'oops', labelKey: 'rating-1' },
  { value: 2, state: 'sleep', labelKey: 'rating-2' },
  { value: 3, state: 'idle', labelKey: 'rating-3' },
  { value: 4, state: 'hello', labelKey: 'rating-4' },
  { value: 5, state: 'pb', labelKey: 'rating-5' }
] as const satisfies ReadonlyArray<{ value: number; state: NexiState; labelKey: string }>

export default function FeedbackModal() {
  const { data: session } = useSession()
  const { close } = useOverlayStore()
  const t = useTranslations('Index.Feedback')
  const { rating, comment, setRating, setComment, clear } = useFeedbackDraft()
  const [attempted, setAttempted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [failed, setFailed] = useState(false)

  const trimmedComment = comment.trim()

  const missing = !rating ? 'pick-rating' : !trimmedComment ? 'write-comment' : null

  const handleSubmit = async () => {
    setAttempted(true)
    if (!rating || !trimmedComment || !session?.user?.id) return

    setIsSubmitting(true)
    setFailed(false)
    try {
      const res = await fetch('/api/v1/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comment: trimmedComment })
      })

      if (res.ok) {
        setSubmitted(true)
        clear()
      } else setFailed(true)
    } catch (error) {
      console.error('Error submitting feedback:', error)
      setFailed(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <DialogContent className="sm:max-w-md">
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <Nexi state="pb" size={88} aria-hidden />
          <div className="flex flex-col gap-1.5">
            <DialogTitle>{t('thanks')}</DialogTitle>
            <DialogDescription>{t('thanks-note')}</DialogDescription>
          </div>
          <Button onClick={close} variant="outline" className="pointer-coarse:h-11">
            {t('close')}
          </Button>
        </div>
      </DialogContent>
    )
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{t('title')}</DialogTitle>
        <DialogDescription>{t('description')}</DialogDescription>
      </DialogHeader>

      <div
        role="radiogroup"
        aria-label={t('description')}
        className="grid grid-cols-5 gap-[3px] bg-muted p-[3px] dark:bg-muted/50"
      >
        {RATING_NEXI.map(({ value, state, labelKey }) => {
          const selected = rating === value
          return (
            <button
              key={value}
              type="button"
              role="radio"
              onClick={() => setRating(value)}
              aria-checked={selected}
              className={cn(
                'group flex min-w-0 cursor-pointer flex-col items-center gap-1.5 px-1 py-3 outline-none transition-colors active:bg-foreground/10 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring',
                selected && 'menu-item bg-background dark:bg-muted'
              )}
            >
              <span
                className={cn(
                  'transition-opacity',
                  rating && !selected ? 'opacity-60 group-hover:opacity-100' : 'opacity-100'
                )}
              >
                <Nexi state={state} size={56} aria-hidden />
              </span>
              <span className={cn('w-full truncate text-center text-[13px]', selected && 'font-semibold')}>
                {t(labelKey)}
              </span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-col gap-2">
        <Textarea
          aria-label={t('placeholder')}
          placeholder={t('placeholder')}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          required
          aria-required
          className="resize-none"
        />
        <p className="flex items-start gap-2 text-[15px] leading-snug">
          <MailCheckGlyph aria-hidden className="mt-px size-5 shrink-0" />
          {t('personal-note')}
        </p>
        {(failed || (attempted && missing)) && (
          <p role="alert" className="text-[15px] font-medium text-destructive">
            {t(missing ?? 'error')}
          </p>
        )}
      </div>

      <DialogFooter className="gap-2 [&>*]:pointer-coarse:h-11">
        <Button variant="outline" onClick={close}>
          {t('cancel')}
        </Button>
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? t('sending') : t('submit')}
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
