'use client'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/shared/lib/utils'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { TimerStatus } from '@/features/timer/model/enums'
import useSolveData from '@/features/timer/model/useSolveData'
import { useBluetoothTimerStore } from '@/features/bluetooth-timer/model/useBluetoothTimerStore'
import { useBluetoothTimerSolve } from '@/features/bluetooth-timer/model/useBluetoothTimerSolve'
import { isBluetoothSupported, normalizeMac } from '@nexustimer/bluetooth-timer'

export default function BluetoothTimer() {
  const t = useTranslations('Index.HomePage')
  const tIndex = useTranslations('Index')
  const status = useBluetoothTimerStore((s) => s.status)
  const lostConnection = useBluetoothTimerStore((s) => s.lostConnection)
  const macRequest = useBluetoothTimerStore((s) => s.macRequest)
  const connect = useBluetoothTimerStore((s) => s.connect)
  const disconnect = useBluetoothTimerStore((s) => s.disconnect)
  const provideMac = useBluetoothTimerStore((s) => s.provideMac)
  const isSolving = useTimerStore((s) => s.isSolving)
  const timerStatus = useTimerStore((s) => s.timerStatus)
  const { saveSolveManualMode } = useSolveData()
  const [supported, setSupported] = useState<boolean | null>(null)
  const [macInput, setMacInput] = useState('')
  const [macError, setMacError] = useState(false)

  const connected = status === 'connected'
  useBluetoothTimerSolve(connected, (timeMs) => void saveSolveManualMode(timeMs))

  useEffect(() => {
    setSupported(isBluetoothSupported())
  }, [])

  useEffect(() => {
    if (!lostConnection) return
    toast.error(t('timer-connection-lost'))
    useBluetoothTimerStore.setState({ lostConnection: false })
  }, [lostConnection, t])

  useEffect(() => {
    if (!macRequest) return
    setMacInput(macRequest.suggestedMac ?? '')
    setMacError(false)
  }, [macRequest])

  const handleConnect = async () => {
    const result = await connect()
    if (result === 'unavailable') toast.error(t('bluetooth-off'))
    if (result === 'error') toast.error(t('timer-connection-error'))
  }

  const submitMac = () => {
    const mac = normalizeMac(macInput)
    if (!mac) {
      setMacError(true)
      return
    }
    provideMac(mac)
  }

  if (supported === null) return null

  if (!supported) {
    return <p className="mt-4 max-w-xs text-center text-sm text-muted-foreground">{t('bluetooth-timer-unsupported')}</p>
  }

  if (macRequest) {
    return (
      <form
        className="mt-4 flex w-full max-w-xs flex-col items-center gap-3"
        data-testid="bluetooth-timer-mac-form"
        onSubmit={(event) => {
          event.preventDefault()
          submitMac()
        }}
      >
        <p className="text-center text-sm text-muted-foreground">{t('timer-mac-desc')}</p>
        <Input
          autoFocus
          value={macInput}
          onChange={(event) => {
            setMacInput(event.target.value)
            setMacError(false)
          }}
          placeholder="AA:BB:CC:DD:EE:FF"
          aria-label={macRequest.deviceName}
          aria-invalid={macError}
          className="text-center font-mono uppercase"
          data-testid="bluetooth-timer-mac-input"
        />
        {macError && <p className="text-xs text-destructive">{t('timer-mac-invalid')}</p>}
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => provideMac(null)}>
            {tIndex('Inputs.cancel')}
          </Button>
          <Button type="submit" size="sm" data-testid="bluetooth-timer-mac-submit">
            {t('connect-timer')}
          </Button>
        </div>
      </form>
    )
  }

  if (connected) {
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
