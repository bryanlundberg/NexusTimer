'use client'

import Image from 'next/image'
import { motion } from 'motion/react'
import { useTranslations } from 'next-intl'
import { cn } from '@/shared/lib/utils'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { LIGHT_COLORS } from '@/features/events/lib/festive'
import { noise } from '@/features/events/lib/noise'
import { useEventModalStore } from '@/features/events/model/useEventModalStore'
import { useEventStatus } from '@/features/events/model/useEventStatus'

type EventSidebarPreviewProps = {
  onOpen?: () => void
}

const SNOWFLAKE = 'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5'

const BULBS = 11
const FLAKES = 9

export function EventSidebarPreview({ onOpen }: EventSidebarPreviewProps) {
  const t = useTranslations('Index.Events')
  const { event, signedIn, status } = useEventStatus()
  const open = useEventModalStore((store) => store.open)
  const solving = useTimerStore((store) => store.isSolving)

  if (!event) return null

  const live = !solving
  const total = event.requiredClaims
  const claimed = Math.min(status?.days.length ?? 0, total)
  const ready = Boolean(signedIn && status && !status.claimedToday && !status.badgeGranted)

  const label = !signedIn
    ? t('sign-in-to-join')
    : status?.badgeGranted
      ? t('completed')
      : ready
        ? t('gift-ready')
        : status
          ? t('come-back-tomorrow')
          : t('progress-short', { count: claimed, total })

  return (
    <motion.button
      type="button"
      onClick={() => {
        onOpen?.()
        open()
      }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover="hover"
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="notch-br relative w-full cursor-pointer overflow-hidden bg-[linear-gradient(135deg,#7f1d1d,#c0262d_55%,#991b1b)] text-left text-white transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-white/25" />

      {ready && (
        <motion.span
          aria-hidden
          className="absolute inset-0 shadow-[inset_0_0_18px_rgba(253,230,138,0.55)]"
          animate={live ? { opacity: [0.25, 1, 0.25] } : { opacity: 0.6 }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: FLAKES }, (_, i) => {
          const duration = 5 + noise(i, 2) * 5
          return (
            <motion.span
              key={i}
              className="absolute -top-2 size-1 rounded-full bg-white"
              style={{ left: `${8 + noise(i, 3) * 84}%`, opacity: 0.25 + noise(i, 5) * 0.45 }}
              animate={live ? { y: [0, 110], x: [0, (noise(i, 4) - 0.5) * 16, 0] } : { y: 0 }}
              transition={{ duration, repeat: Infinity, ease: 'linear', delay: -noise(i, 6) * duration }}
            />
          )
        })}
      </span>

      <span aria-hidden className="absolute inset-x-3 top-1.5 flex justify-between">
        {Array.from({ length: BULBS }, (_, i) => {
          const color = LIGHT_COLORS[i % LIGHT_COLORS.length]
          return (
            <motion.span
              key={i}
              className="size-1.5 rounded-full"
              style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }}
              animate={live ? { opacity: [0.35, 1, 0.35] } : { opacity: 1 }}
              transition={{
                duration: 1.2 + noise(i, 1) * 1.4,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: noise(i, 2) * 1.5
              }}
            />
          )
        })}
      </span>

      <motion.span
        aria-hidden
        className="absolute -right-3 bottom-1 size-16"
        variants={{ hover: { scale: 1.15 } }}
        transition={{ type: 'spring', stiffness: 200, damping: 14 }}
      >
        <motion.svg
          viewBox="0 0 24 24"
          className="size-full fill-none stroke-white/10 stroke-[1.5]"
          animate={live ? { rotate: 360 } : undefined}
          transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
        >
          <path d={SNOWFLAKE} />
        </motion.svg>
      </motion.span>
      <motion.svg
        aria-hidden
        viewBox="0 0 24 24"
        className="absolute top-5 right-14 size-5 fill-none stroke-white/15 stroke-2"
        animate={live ? { rotate: -360 } : undefined}
        transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
      >
        <path d={SNOWFLAKE} />
      </motion.svg>

      <motion.span
        aria-hidden
        className="absolute inset-y-0 -left-1/3 w-1/4 skew-x-[-20deg] bg-white/10 blur-sm"
        animate={live ? { x: ['0%', '600%'] } : undefined}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 6 }}
      />

      <span className="relative flex items-center gap-3 px-3 pt-5 pb-3">
        <motion.span
          className="shrink-0"
          variants={{ hover: { scale: 1.1, rotate: -8 } }}
          transition={{ type: 'spring', stiffness: 300, damping: 12 }}
        >
          <motion.span
            className="block"
            animate={live ? (ready ? { y: [0, -3, 0], rotate: [0, -10, 10, -6, 0] } : { y: [0, -2, 0] }) : undefined}
            transition={
              ready
                ? {
                    y: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
                    rotate: { duration: 0.8, repeat: Infinity, repeatDelay: 2.6, ease: 'easeInOut' }
                  }
                : { duration: 3.5, repeat: Infinity, ease: 'easeInOut' }
            }
          >
            <Image
              src={`/achievements/badge-${event.badgeKey}.svg`}
              unoptimized
              alt=""
              width={48}
              height={48}
              className="size-12 drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]"
              draggable={false}
            />
          </motion.span>
        </motion.span>
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-sm leading-tight font-semibold">{t(`${event.id}.name`)}</span>
            <motion.span
              key={label}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={cn('truncate text-xs leading-tight', ready ? 'font-medium text-amber-200' : 'text-white/75')}
            >
              {label}
            </motion.span>
          </span>
          <span className="flex items-center gap-2">
            <span className="flex flex-1 gap-1" aria-hidden>
              {Array.from({ length: total }, (_, i) => (
                <span key={i} className="relative h-1.5 flex-1 overflow-hidden bg-white/20">
                  {i < claimed && (
                    <motion.span
                      className="absolute inset-0 origin-left bg-amber-300"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.4, ease: 'easeOut', delay: 0.2 + i * 0.07 }}
                    />
                  )}
                  {ready && i === claimed && (
                    <motion.span
                      className="absolute inset-0 bg-white"
                      animate={live ? { opacity: [0.15, 0.7, 0.15] } : { opacity: 0.4 }}
                      transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  )}
                </span>
              ))}
            </span>
            <span className="text-[11px] font-medium text-white/80 tabular-nums">
              {claimed}/{total}
            </span>
          </span>
        </span>
      </span>
    </motion.button>
  )
}
