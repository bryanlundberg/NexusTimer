'use client'

import { useCallback, type ReactNode } from 'react'
import type { SmartCubeConnection } from 'smartcube-web-bluetooth'
import { useSmartSessionStore } from '@/features/smart-cube/model/useSmartSessionStore'
import { useSmartCubePlayer } from '@/features/smart-cube/model/useSmartCubePlayer'
import { useSmartCubeGyro } from '@/features/smart-cube/model/useSmartCubeGyro'
import { SolvingTime } from '@/features/smart-cube/ui/SolvingTime'
import { inspectionLabel } from '@/features/timer/lib/inspection'
import { timerFontClass } from '@/features/timer/model/timerFonts'
import { useSettingsStore } from '@/shared/model/settings/useSettingsStore'
import { cn } from '@/shared/lib/utils'

interface SmartCubeTimerProps {
  connection: SmartCubeConnection
  secondaryActions?: (onSync: () => void, gyroActive: boolean, onReset: () => void) => ReactNode
}

// View over the smart-cube session. The session runs in a module-level store
// fed by the Bluetooth subscription, so mounting or unmounting this component
// never starts, stops or interrupts tracking.
export function SmartCubeTimer({ connection, secondaryActions }: SmartCubeTimerProps) {
  const phase = useSmartSessionStore((store) => store.phase)
  const solvingTime = useSmartSessionStore((store) => store.solvingTime)
  const lastSolveTime = useSmartSessionStore((store) => store.lastSolveTime)
  const lastSolvePenalty = useSmartSessionStore((store) => store.lastSolvePenalty)
  const inspectionTime = useSmartSessionStore((store) => store.inspectionTime)
  const solveStats = useSmartSessionStore((store) => store.solveStats)
  const resync = useSmartSessionStore((store) => store.resync)
  const timerFont = useSettingsStore((store) => store.settings.features.timerFont)
  const font = cn(timerFontClass(timerFont), 'font-normal')

  const { canvasRef, canvasStyle, player } = useSmartCubePlayer()
  const { active: gyroActive, resetOrientation } = useSmartCubeGyro({ player, connection })

  const syncSolved = useCallback(() => {
    resync()
    if (connection.capabilities.reset) {
      connection.sendCommand({ type: 'REQUEST_RESET' }).catch(() => {})
    }
  }, [resync, connection])

  // The last time stays on screen while the next scramble is applied.
  const displayTime = phase === 'solving' ? solvingTime : (lastSolveTime ?? solvingTime)
  const lastPenalty = phase !== 'solving' && lastSolveTime != null ? lastSolvePenalty : 'none'

  return (
    <div className="grow flex flex-col items-center justify-center gap-1.5 sm:gap-3">
      <canvas ref={canvasRef} style={canvasStyle} className="overflow-hidden" />

      {phase === 'inspecting' && inspectionTime != null ? (
        <div className={cn('text-5xl sm:text-7xl tabular-nums text-timer-inspect', font)}>
          {inspectionLabel(inspectionTime)}
        </div>
      ) : lastPenalty === 'dnf' ? (
        <div className={cn('text-5xl sm:text-7xl leading-none text-destructive', font)}>DNF</div>
      ) : (
        <div className="flex items-baseline gap-2">
          <SolvingTime ms={displayTime || 0} fontClassName={font} />
          {lastPenalty === 'plus2' && (
            <span className={cn('text-3xl sm:text-5xl leading-none text-destructive', font)}>+2</span>
          )}
        </div>
      )}

      {solveStats && (
        <div className="flex flex-col items-center gap-1 w-full max-w-56">
          <div className="flex items-center gap-2 text-xs sm:text-sm tabular-nums text-muted-foreground">
            <span>
              <span className="font-semibold text-foreground">{solveStats.moveCount}</span> moves
            </span>
            <span className="text-muted-foreground/50">·</span>
            <span>
              <span className="font-semibold text-foreground">{solveStats.tps.toFixed(2)}</span> TPS
            </span>
            {solveStats.method && (
              <>
                <span className="text-muted-foreground/50">·</span>
                <span className="font-semibold text-foreground">{solveStats.method}</span>
              </>
            )}
          </div>

          {solveStats.segments && (
            <div className="flex h-1.5 w-full overflow-hidden rounded-full">
              {solveStats.segments.map((segment) => (
                <div key={segment.key} className={segment.bgClass} style={{ width: `${segment.pct}%` }} />
              ))}
            </div>
          )}
        </div>
      )}

      {phase !== 'solving' && phase !== 'inspecting' && secondaryActions?.(syncSolved, gyroActive, resetOrientation)}
    </div>
  )
}
