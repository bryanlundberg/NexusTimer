'use client'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/shared/lib/utils'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { TimerStatus } from '@/features/timer/model/enums'
import useSolveData from '@/features/timer/model/useSolveData'
import {
  loadBluetoothTimerModule,
  useBluetoothTimerStore
} from '@/features/bluetooth-timer/model/useBluetoothTimerStore'
import { useBluetoothTimerSolve } from '@/features/bluetooth-timer/model/useBluetoothTimerSolve'

export default function BluetoothTimer() {
  const t = useTranslations('Index.HomePage')
  const status = useBluetoothTimerStore((s) => s.status)
  const connection = useBluetoothTimerStore((s) => s.connection)
  const lostConnection = useBluetoothTimerStore((s) => s.lostConnection)
  const connect = useBluetoothTimerStore((s) => s.connect)
  const disconnect = useBluetoothTimerStore((s) => s.disconnect)
  const isSolving = useTimerStore((s) => s.isSolving)
  const timerStatus = useTimerStore((s) => s.timerStatus)
  const { saveSolveManualMode } = useSolveData()
  const [supported, setSupported] = useState<boolean | null>(null)

  useBluetoothTimerSolve(connection, (timeMs) => void saveSolveManualMode(timeMs))

  useEffect(() => {
    const ok = typeof navigator !== 'undefined' && 'bluetooth' in navigator && !!navigator.bluetooth
    setSupported(ok)
    if (ok) loadBluetoothTimerModule().catch(() => {})
  }, [])

  useEffect(() => {
    if (!lostConnection) return
    toast.error(t('timer-connection-lost'))
    useBluetoothTimerStore.setState({ lostConnection: false })
  }, [lostConnection, t])

  const handleConnect = async () => {
    const result = await connect()
    if (result === 'error') toast.error(t('timer-connection-error'))
  }

  if (supported === null) return null

  if (!supported) {
    return <p className="mt-4 max-w-xs text-center text-sm text-muted-foreground">{t('bluetooth-timer-unsupported')}</p>
  }

  if (status === 'connected' && connection) {
    const busy = isSolving || timerStatus !== TimerStatus.IDLE
    return (
      <div className={cn('mt-4 flex items-center gap-2 text-xs text-muted-foreground', busy && 'invisible')}>
        <span aria-hidden className="size-2 shrink-0 rounded-full bg-success" />
        <span>{t('modes.stackmat-bluetooth')}</span>
        <Button type="button" variant="outline" size="sm" onClick={disconnect} data-testid="bluetooth-timer-disconnect">
          {t('disconnect')}
        </Button>
      </div>
    )
  }

  return (
    <Button
      type="button"
      onClick={handleConnect}
      disabled={status === 'connecting'}
      size="sm"
      className="mt-4 sm:h-9 sm:px-4 sm:text-sm"
      data-testid="bluetooth-timer-connect"
    >
      {status === 'connecting' ? t('connecting') : status === 'error' ? t('retry-connection') : t('connect-timer')}
    </Button>
  )
}
