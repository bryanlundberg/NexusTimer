'use client'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { useTranslations } from 'next-intl'
import { useEffect, useRef } from 'react'
import type { AnimatedIconHandle } from '@/components/ui/types'
import { TimerMode } from '@/features/timer/model/enums'
import LayoutDashboardIcon from '@/components/ui/layout-dashboard-icon'
import { cn } from '@/shared/lib/utils'
import {
  BluetoothGlyph,
  CableGlyph,
  CheckGlyph,
  ChevronDownGlyph,
  VirtualCubeGlyph,
  KeyboardGlyph,
  TimerGlyph,
  type GlyphIcon
} from '@/components/ui/glyph-icons'

interface ModeConfig {
  value: TimerMode
  tKey: string
  testId: string
  icon: GlyphIcon
  requires?: string[]
  badge?: string
  comingSoon?: boolean
}

const VIRTUAL_ONLY_CATEGORIES: string[] = ['2x2 Virtual', '3x3 Virtual']

const MODES: ModeConfig[] = [
  { value: TimerMode.NORMAL, tKey: 'normal', testId: 'mode-normal', icon: TimerGlyph },
  { value: TimerMode.MANUAL, tKey: 'manual', testId: 'mode-manual', icon: KeyboardGlyph },
  { value: TimerMode.STACKMAT, tKey: 'stackmat', testId: 'mode-stackmat', icon: CableGlyph },
  {
    value: TimerMode.STACKMAT_BLUETOOTH,
    tKey: 'stackmat-bluetooth',
    testId: 'mode-stackmat-bluetooth',
    icon: BluetoothGlyph
  },
  {
    value: TimerMode.KEYBOARD_STACKMAT,
    tKey: 'keyboard-stackmat',
    testId: 'mode-keyboard-stackmat',
    icon: KeyboardGlyph
  },
  {
    value: TimerMode.VIRTUAL,
    tKey: 'virtual',
    testId: 'mode-virtual',
    icon: VirtualCubeGlyph,
    requires: VIRTUAL_ONLY_CATEGORIES,
    badge: '2x2 · 3x3 Virtual'
  },
  { value: TimerMode.SMART_CUBE, tKey: 'smart', testId: 'mode-smart', icon: BluetoothGlyph, requires: ['3x3'] }
]

export default function ButtonSelectMode() {
  const timerMode = useTimerStore((state) => state.timerMode)
  const setTimerMode = useTimerStore((state) => state.setTimerMode)
  const selectedCube = useTimerStore((state) => state.selectedCube)
  const t = useTranslations('Index')
  const iconRef = useRef<AnimatedIconHandle>(null)

  useEffect(() => {
    if (!selectedCube) return
    const isVirtualOnly = VIRTUAL_ONLY_CATEGORIES.includes(selectedCube.category)

    if (isVirtualOnly) {
      if (timerMode !== TimerMode.VIRTUAL) setTimerMode(TimerMode.VIRTUAL)
      return
    }

    if (timerMode === TimerMode.VIRTUAL) {
      setTimerMode(TimerMode.NORMAL)
    }
    if (selectedCube.category !== '3x3' && timerMode === TimerMode.SMART_CUBE) {
      setTimerMode(TimerMode.NORMAL)
    }
  }, [selectedCube, setTimerMode, timerMode])

  const isModeDisabled = (mode: ModeConfig) => {
    if (mode.comingSoon) return true
    if (selectedCube && VIRTUAL_ONLY_CATEGORIES.includes(selectedCube.category)) {
      return mode.value !== TimerMode.VIRTUAL
    }
    return !!mode.requires && (!selectedCube || !mode.requires.includes(selectedCube.category))
  }

  const activeMode = MODES.find((mode) => mode.value === timerMode) ?? MODES[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          data-testid={'button-select-mode'}
          className="field field-hover group inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 px-3 text-sm outline-none pointer-coarse:h-10 disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:shrink-0"
          disabled={!selectedCube}
          onMouseEnter={() => iconRef.current?.startAnimation()}
          onMouseLeave={() => iconRef.current?.stopAnimation()}
        >
          <LayoutDashboardIcon ref={iconRef} size={16} />
          <span className="hidden max-w-28 truncate md:inline-block">{t(`HomePage.modes.${activeMode.tKey}`)}</span>
          <ChevronDownGlyph className="size-4 opacity-50 transition-transform duration-200 group-data-[state=open]:rotate-180" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-80 max-w-[calc(100vw-1rem)]"
        innerClassName="p-0"
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          ;(document.activeElement as HTMLElement | null)?.blur()
        }}
      >
        <div className="border-b border-border bg-muted/40 px-3.5 py-3">
          <p className="font-display text-[10px] leading-none font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            {t('HomePage.mode')}
          </p>
          <p className="mt-1.5 text-[13px] leading-snug text-foreground">{t('HomePage.modes-subtitle')}</p>
        </div>
        <DropdownMenuRadioGroup
          value={timerMode}
          onValueChange={(value) => setTimerMode(value as TimerMode)}
          className="flex flex-col gap-0.5 p-1.5"
        >
          {MODES.map((mode) => {
            const isActive = timerMode === mode.value
            const isDisabled = isModeDisabled(mode)
            const Icon = mode.icon

            return (
              <DropdownMenuRadioItem
                key={mode.value}
                value={mode.value}
                data-testid={mode.testId}
                disabled={isDisabled}
                className="group/mode flex cursor-pointer items-center gap-3 px-2 py-2 text-foreground transition-colors data-[disabled]:opacity-100 data-[state=checked]:bg-foreground/5 data-[state=checked]:focus:bg-foreground/10 [&>span]:hidden"
              >
                <div
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center border transition-colors',
                    isActive && 'border-transparent bg-foreground/10 text-foreground',
                    !isActive && isDisabled && 'border-dashed border-border text-muted-foreground/50',
                    !isActive &&
                      !isDisabled &&
                      'border-transparent bg-muted/60 text-muted-foreground group-focus/mode:bg-background group-focus/mode:text-foreground'
                  )}
                >
                  <Icon className="size-4" />
                </div>
                <div className="flex min-w-0 grow flex-col gap-0.5">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        'truncate font-display text-sm leading-tight font-semibold tracking-tight',
                        isDisabled && 'text-muted-foreground/60'
                      )}
                    >
                      {t(`HomePage.modes.${mode.tKey}`)}
                    </span>
                    {(mode.badge || mode.requires) && (
                      <span className="shrink-0 border border-border bg-muted px-1 py-px font-mono text-[10px] leading-tight font-medium tracking-wide text-muted-foreground">
                        {mode.badge ?? mode.requires!.join(' · ')}
                      </span>
                    )}
                    {mode.comingSoon && (
                      <span className="shrink-0 border border-primary/40 bg-primary/10 px-1 py-px font-mono text-[10px] leading-tight font-medium tracking-wide text-primary uppercase">
                        {t('HomePage.modes-soon')}
                      </span>
                    )}
                  </div>
                  <span
                    className={cn(
                      'text-xs leading-snug font-normal',
                      isDisabled ? 'text-muted-foreground/50' : 'text-muted-foreground'
                    )}
                  >
                    {t(`HomePage.modes-desc.${mode.tKey}`)}
                  </span>
                </div>
                <CheckGlyph
                  className={cn(
                    'size-4 shrink-0 self-center text-primary transition-opacity duration-150',
                    isActive ? 'opacity-100' : 'opacity-0'
                  )}
                />
              </DropdownMenuRadioItem>
            )
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
