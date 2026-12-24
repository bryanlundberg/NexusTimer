'use client'

import { useEffect, useRef, useState } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { useFormatter, useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { CheckGlyph, CloseGlyph } from '@/components/ui/glyph-icons'
import { Link } from '@/shared/config/i18n/navigation'
import { useBackDismiss } from '@/shared/model/useBackDismiss'
import { eventBadge } from '@/features/events/lib/eventBadge'
import { playCheckInChime, playUnlockFanfare, primeEventAudio } from '@/features/events/lib/eventChime'
import { FESTIVE_BUTTON } from '@/features/events/lib/festive'
import { useCountdown } from '@/features/events/model/useCountdown'
import { useEventModalStore } from '@/features/events/model/useEventModalStore'
import { useEventStatus } from '@/features/events/model/useEventStatus'
import { EventBadgeStage } from '@/features/events/ui/EventBadgeStage'
import { EventCheckInButton } from '@/features/events/ui/EventCheckInButton'
import { EventGarland } from '@/features/events/ui/EventGarland'
import { EventOrnaments } from '@/features/events/ui/EventOrnaments'
import { EventSnowfall } from '@/features/events/ui/EventSnowfall'
import { EventWinterScene } from '@/features/events/ui/EventWinterScene'

type Phase = 'idle' | 'lit' | 'celebrate'

const BACKDROP =
  'radial-gradient(ellipse 55% 38% at 50% 30%, rgba(255,240,214,0.85), transparent 72%), linear-gradient(180deg, #7fa9d4 0%, #b4d0ea 30%, #e3edf7 55%, #fbe7dc 72%, #f4f7fb 100%)'

let introSeen = false

const INTRO_EASE = [0.35, 0, 0.2, 1] as const

const rise = (delay: number) => ({
  initial: { y: 16, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { duration: 0.5, ease: 'easeOut' as const, delay }
})

export function EventModal() {
  const t = useTranslations('Index.Events')
  const tInputs = useTranslations('Index.Inputs')
  const format = useFormatter()
  const isOpen = useEventModalStore((store) => store.isOpen)
  const setOpen = useEventModalStore((store) => store.setOpen)
  const { event, signedIn, sessionLoading, status, isLoading, isClaiming, claim, refresh } = useEventStatus()
  const [phase, setPhase] = useState<Phase>('idle')
  const [justLit, setJustLit] = useState<number | null>(null)
  const celebrateTimer = useRef<number | undefined>(undefined)
  const reduceMotion = useReducedMotion()
  const progress = useMotionValue(introSeen ? 1 : 0)
  const [introDone, setIntroDone] = useState(introSeen)
  const intro = useRef<ReturnType<typeof animate> | null>(null)

  const { open, onOpenChange } = useBackDismiss({
    open: isOpen,
    onOpenChange: (next) => {
      setOpen(next)
      if (next) return
      window.clearTimeout(celebrateTimer.current)
      setPhase('idle')
      setJustLit(null)
    }
  })

  useEffect(() => () => window.clearTimeout(celebrateTimer.current), [])

  useEffect(() => {
    if (!isOpen) return
    if (introSeen || reduceMotion) {
      progress.set(1)
      setIntroDone(true)
      return
    }
    progress.set(0)
    setIntroDone(false)
    intro.current = animate(progress, 1, {
      duration: 3,
      ease: INTRO_EASE,
      onComplete: () => {
        introSeen = true
        setIntroDone(true)
      }
    })
    return () => intro.current?.stop()
  }, [isOpen, progress, reduceMotion])

  const skipIntro = () => {
    introSeen = true
    intro.current?.stop()
    progress.set(1)
    setIntroDone(true)
  }

  const countdown = useCountdown(open && status?.claimedToday && !status.badgeGranted ? status.nextResetAt : null)

  if (!event) return null

  const badge = eventBadge(event)
  const total = event.requiredClaims
  const claimed = Math.min(status?.days.length ?? 0, total)
  const ready = Boolean(status && !status.claimedToday && !status.badgeGranted)
  const unlocked = Boolean(status?.badgeGranted) && phase !== 'lit'
  const endsAt = format.dateTime(new Date(Date.parse(event.endsAt) - 60_000), { dateStyle: 'long', timeStyle: 'short' })

  const handleCheckIn = async () => {
    primeEventAudio()
    try {
      const result = await claim()
      if (!result?.claimed) return
      setJustLit(Math.min(result.status.days.length, total) - 1)
      playCheckInChime()
      if (!result.badgeUnlocked) return
      setPhase('lit')
      celebrateTimer.current = window.setTimeout(() => {
        setPhase('celebrate')
        playUnlockFanfare()
      }, 900)
    } catch {
      toast.error(t('claim-error'))
      void refresh()
    }
  }

  const close = () => onOpenChange(false)

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Content forceMount asChild aria-describedby={undefined}>
              <motion.div
                className="fixed inset-0 z-50 overflow-hidden text-[#0f2a4a] outline-none"
                style={{ background: BACKDROP }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <EventWinterScene progress={progress} />
                <EventSnowfall />
                {introDone && <EventGarland />}

                <DialogPrimitive.Close
                  className="absolute top-14 right-4 z-10 grid size-10 cursor-pointer place-items-center text-[#0f2a4a]/70 transition-colors hover:text-[#0f2a4a] focus-visible:outline-2 focus-visible:outline-[#0f2a4a]"
                  aria-label={tInputs('close')}
                >
                  <CloseGlyph className="size-5" />
                </DialogPrimitive.Close>

                <div
                  className="relative size-full overflow-y-auto"
                  onClick={(e) => {
                    if (!introDone) skipIntro()
                    else if (e.target === e.currentTarget) close()
                  }}
                >
                  {!introDone && (
                    <DialogPrimitive.Title className="sr-only">{t(`${event.id}.name`)}</DialogPrimitive.Title>
                  )}
                  {introDone && (
                    <motion.div
                      className="mx-auto flex min-h-full w-full max-w-sm flex-col items-center justify-center gap-5 px-6 pt-20 pb-10 text-center [text-shadow:0_1px_0_rgba(255,255,255,0.65)]"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 1.1, ease: 'easeOut' }}
                    >
                      {phase === 'celebrate' && (
                        <motion.p
                          className="text-xs font-semibold tracking-[0.3em] text-red-700 uppercase"
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: 'spring', stiffness: 260, damping: 14 }}
                        >
                          {t('badge-unlocked')}
                        </motion.p>
                      )}

                      <EventBadgeStage
                        event={event}
                        claimed={claimed}
                        unlocked={unlocked}
                        celebrate={phase === 'celebrate'}
                      />

                      <motion.div className="-mt-4 flex flex-col gap-2" {...rise(0.3)}>
                        <DialogPrimitive.Title className="font-display text-2xl font-semibold tracking-tight">
                          {badge.title}
                        </DialogPrimitive.Title>
                        {(unlocked || claimed === 0) && (
                          <p className="text-sm text-pretty text-[#34506f]">
                            {unlocked ? t('badge-earned') : t(`${event.id}.description`, { total })}
                          </p>
                        )}
                      </motion.div>

                      <div className="w-full">
                        <EventOrnaments total={total} claimed={claimed} pending={ready} justLit={justLit} />
                        <span className="sr-only">{t('progress', { count: claimed, total })}</span>
                      </div>

                      <motion.div className="flex w-full flex-col items-center gap-2" {...rise(0.9)}>
                        {!signedIn && !sessionLoading ? (
                          <Link href="/sign-in" onClick={close} className={FESTIVE_BUTTON}>
                            {t('sign-in')}
                          </Link>
                        ) : status?.badgeGranted && phase !== 'lit' ? null : status?.claimedToday ? (
                          justLit !== null ? (
                            <motion.p
                              className="flex items-center gap-2 text-sm font-semibold text-green-700"
                              initial={{ scale: 0.7, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                            >
                              <CheckGlyph aria-hidden className="size-4" />
                              {t('claimed')}
                            </motion.p>
                          ) : (
                            <p className="text-sm text-[#34506f]">
                              {countdown ? t('come-back-in', countdown) : t('come-back-tomorrow')}
                            </p>
                          )
                        ) : (
                          <EventCheckInButton
                            label={t('claim-today')}
                            disabled={isLoading || isClaiming || !status}
                            onClick={handleCheckIn}
                          />
                        )}
                      </motion.div>

                      <motion.p className="text-[11px] text-[#4d6886]" {...rise(1)}>
                        {t('ends-at', { date: endsAt })}
                      </motion.p>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        )}
      </AnimatePresence>
    </DialogPrimitive.Root>
  )
}
