import { useEffect, useEffectEvent, useRef, useState } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { useTranslations } from 'next-intl'
import { cn } from '@/shared/lib/utils'
import { mountLastTurnCube, type LastTurnCube } from '../../lib/mountLastTurnCube'
import { playCelebration, primeCelebrationSound } from '../../lib/celebrationSound'
import styles from './celebration.module.css'

const OPEN_DELAY_MS = 300

export function LastTurn({ onOpen }: { onOpen: () => void }) {
  const t = useTranslations('Index.Plus')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const cube = useRef<LastTurnCube | null>(null)
  const openTimer = useRef(0)
  const [step, setStep] = useState<'loading' | 'ready' | 'turning' | 'solved'>('loading')

  const solve = useEffectEvent(() => {
    playCelebration()
    setStep('solved')
    openTimer.current = window.setTimeout(onOpen, OPEN_DELAY_MS)
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const mounting = new AbortController()

    mountLastTurnCube(canvas, () => solve(), mounting.signal)
      .catch(() => null)
      .then((mounted) => {
        if (mounting.signal.aborted) return mounted?.dispose()
        cube.current = mounted
        setStep('ready')
      })

    return () => {
      mounting.abort()
      window.clearTimeout(openTimer.current)
      cube.current?.dispose()
      cube.current = null
    }
  }, [])

  const turn = () => {
    if (step !== 'ready') return
    primeCelebrationSound()
    setStep('turning')
    if (cube.current) cube.current.turn()
    else solve()
  }

  return (
    <button
      type="button"
      onClick={turn}
      className="group absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-2 px-6 text-center outline-none"
    >
      <span className={cn(styles.cube, step === 'solved' && styles.solved)}>
        <canvas
          ref={canvasRef}
          aria-hidden
          className={cn(
            'size-[min(82vw,54dvh)] transition-[opacity,scale] duration-500 ease-out group-active:scale-95 motion-reduce:transition-none',
            step === 'loading' && 'scale-90 opacity-0'
          )}
        />
      </span>
      <span
        className={cn('flex flex-col gap-2 transition-opacity', step !== 'loading' && step !== 'ready' && 'opacity-0')}
      >
        <DialogPrimitive.Title asChild>
          <span className="font-display text-3xl leading-tight font-semibold text-balance group-focus-visible:underline sm:text-4xl">
            {t('last-turn')}
          </span>
        </DialogPrimitive.Title>
        <span className="text-base text-pretty text-muted-foreground">{t('last-turn-hint')}</span>
      </span>
    </button>
  )
}
