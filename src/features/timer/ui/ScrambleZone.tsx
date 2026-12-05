import { useEffect, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { AnimatePresence, motion } from 'motion/react'
import { KeyboardGlyph } from '@/components/ui/glyph-icons'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

import { cn } from '@/shared/lib/utils'
import { prewarmSolver, requestCrossHints } from '@/shared/lib/timer/cubeSolverClient'
import { useSettingsStore } from '@/shared/model/settings/useSettingsStore'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { useScrambleGuideStore } from '@/shared/model/timer/useScrambleGuideStore'
import { truncateGuide, type ScrambleGuideItem } from '@/shared/lib/timer/scrambleGuide'

import DrawerHintPanel from '@/features/timer/ui/drawer-hint-panel'
import HintBulbIcon from '@/features/timer/ui/HintBulbIcon'
import VirtualKeymapEditor from '@/features/timer/ui/VirtualKeymapEditor'
import FocusModeToggle from '@/features/focus-mode/ui/FocusModeToggle'
import { useFocusModeStore } from '@/features/focus-mode/model/useFocusModeStore'
import { TimerMode } from '@/features/timer/model/enums'
import { Kbd } from '@/components/ui/kbd'
import { useIsShortcutFree } from '@/features/timer/model/useIsShortcutFree'
import { HINT_CATEGORIES, SCRAMBLE_GUIDE_MAX_MOVES, SCRAMBLE_SIZE_CLASSES } from '@/features/timer/model/const'
import { useScrambleOverflow } from '@/features/timer/model/useScrambleOverflow'

export function ScrambleZone() {
  const selectedCube = useTimerStore((store) => store.selectedCube)
  const scramble = useTimerStore((store) => store.scramble)
  const setHints = useTimerStore((store) => store.setHints)
  const isSolving = useTimerStore((store) => store.isSolving)
  const timerMode = useTimerStore((store) => store.timerMode)
  const settings = useSettingsStore((store) => store.settings)
  const guide = useScrambleGuideStore((store) => store.guide)
  const scrambleReady = useScrambleGuideStore((store) => store.ready)
  const isFocusMode = useFocusModeStore((store) => store.isFocusMode)
  const t = useTranslations('Index')
  const isHintShortcutFree = useIsShortcutFree('KeyX')

  const measureRef = useRef<HTMLParagraphElement>(null)
  const { scrambleSize, scrambleBackground } = settings.features
  const isOverflowing = useScrambleOverflow(measureRef, [scramble, selectedCube, scrambleSize])

  const sizeClasses = SCRAMBLE_SIZE_CLASSES[scrambleSize]
  const isPreparing = !!selectedCube && scramble === null
  const scrambleText = !selectedCube ? t('HomePage.empty-scramble') : (scramble ?? t('HomePage.preparing-scramble'))
  const showGuide = guide != null && (guide.corrections.length > 0 || guide.pending.length > 0)
  const visibleGuide = guide != null ? truncateGuide(guide, SCRAMBLE_GUIDE_MAX_MOVES) : null
  const showModalButton = isOverflowing && !!selectedCube && !showGuide && !scrambleReady
  const showHintButton =
    !isSolving &&
    !isFocusMode &&
    !!selectedCube &&
    !isPreparing &&
    HINT_CATEGORIES.includes(selectedCube.category as (typeof HINT_CATEGORIES)[number])
  const showVirtualKeyboard = timerMode === TimerMode.VIRTUAL && !isSolving && !isFocusMode && !!selectedCube
  const showFocusModeButton = !isSolving && !isFocusMode && !!selectedCube

  useEffect(() => {
    if (!showHintButton) return
    prewarmSolver()
  }, [showHintButton])

  const handleShowHints = () => {
    if (!scramble) return
    requestCrossHints(scramble).then((faces) => {
      if (faces) setHints({ scramble, faces })
    })
  }

  const renderGuideMove = (
    item: ScrambleGuideItem,
    { isCorrection, isNext }: { isCorrection: boolean; isNext: boolean }
  ) => (
    <motion.span
      key={item.key}
      layout
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.1, ease: 'easeIn' } }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className={cn(
        'leading-none',
        isNext
          ? cn(
              'inline-flex items-center justify-center size-[2.1em] rounded-full border-2 font-semibold',
              isCorrection ? 'border-destructive bg-destructive/10 text-destructive' : 'border-primary bg-primary/10'
            )
          : isCorrection && 'text-destructive font-medium'
      )}
    >
      {item.move}
    </motion.span>
  )

  return (
    <div className="relative mx-auto w-full max-w-7xl">
      <div
        className={cn(
          'relative h-auto text-balance p-2 font-semilight text-center mx-auto w-full max-w-7xl',
          sizeClasses,
          scrambleBackground && 'bg-secondary'
        )}
      >
        <p ref={measureRef} aria-hidden className="absolute inset-x-0 invisible pointer-events-none">
          {scrambleText}
        </p>

        {scrambleReady ? (
          <motion.p
            data-testid="scramble-text-zone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="font-semibold tracking-wide text-primary"
          >
            {t('HomePage.ready')}
          </motion.p>
        ) : showGuide ? (
          <p data-testid="scramble-text-zone" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2">
            <AnimatePresence initial={false} mode="popLayout">
              {visibleGuide!.corrections.map((item, i) =>
                renderGuideMove(item, { isCorrection: true, isNext: i === 0 })
              )}
              {visibleGuide!.pending.map((item, i) =>
                renderGuideMove(item, {
                  isCorrection: false,
                  isNext: visibleGuide!.corrections.length === 0 && i === 0
                })
              )}
              {visibleGuide!.hiddenCount > 0 && (
                <motion.span
                  key="guide-overflow"
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.1, ease: 'easeIn' } }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  className="leading-none text-muted-foreground font-medium select-none tabular-nums"
                >
                  …
                </motion.span>
              )}
            </AnimatePresence>
          </p>
        ) : showModalButton ? (
          <Dialog>
            <DialogTrigger className="text-sm opacity-60 hover:opacity-100 transition-opacity">
              [ {t('HomePage.show-scramble')} ]
            </DialogTrigger>
            <DialogContent className="sm:max-w-xl">
              <DialogHeader>
                <VisuallyHidden>
                  <DialogTitle>{t('leaderboard-solve-details.scramble')}</DialogTitle>
                </VisuallyHidden>
                <DialogDescription className={cn('text-card-foreground', sizeClasses)}>{scramble}</DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        ) : isPreparing ? (
          <p data-testid="scramble-text-zone" role="status" className="text-muted-foreground motion-safe:animate-pulse">
            {scrambleText}
          </p>
        ) : (
          <p data-testid="scramble-text-zone">{scrambleText}</p>
        )}
      </div>

      {showHintButton && (
        <div className="absolute z-10 bottom-0 left-0 cursor-pointer duration-300 transition translate-y-10 flex gap-3">
          <TooltipProvider delayDuration={250}>
            <Dialog>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-10 pointer-coarse:size-11 [&>svg]:transition-all [&>svg]:duration-300 [&:hover>svg]:text-record"
                      onClick={handleShowHints}
                      aria-label={t('HomePage.hints')}
                      data-testid="hint-button"
                    >
                      <HintBulbIcon className="size-5" />
                    </Button>
                  </DialogTrigger>
                </TooltipTrigger>

                <DrawerHintPanel />
                <TooltipContent>
                  <p className="flex items-center gap-2">
                    {t('HomePage.hints')}
                    {isHintShortcutFree && <Kbd>X</Kbd>}
                  </p>
                </TooltipContent>
              </Tooltip>
            </Dialog>
          </TooltipProvider>
        </div>
      )}

      <div className="absolute z-10 bottom-0 right-0 cursor-pointer duration-300 transition translate-y-10 flex gap-3">
        <TooltipProvider delayDuration={250}>
          {showFocusModeButton && <FocusModeToggle />}

          {showVirtualKeyboard && (
            <Tooltip>
              <Dialog>
                <TooltipTrigger asChild>
                  <DialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-10 pointer-coarse:size-11"
                      aria-label={t('HomePage.keyboard')}
                    >
                      <KeyboardGlyph className="size-5" />
                    </Button>
                  </DialogTrigger>
                </TooltipTrigger>
                <DialogContent
                  className="p-4 sm:max-w-3xl sm:p-6"
                  showCloseButton
                  onPointerDownOutside={(e) => e.preventDefault()}
                  onInteractOutside={(e) => e.preventDefault()}
                >
                  <DialogHeader>
                    <DialogTitle>{t('HomePage.keyboard-controls')}</DialogTitle>
                    <DialogDescription>{t('HomePage.keyboard-controls-desc')}</DialogDescription>
                  </DialogHeader>
                  <VirtualKeymapEditor />
                </DialogContent>
                <TooltipContent>
                  <p>{t('HomePage.keyboard')}</p>
                </TooltipContent>
              </Dialog>
            </Tooltip>
          )}
        </TooltipProvider>
      </div>
    </div>
  )
}
