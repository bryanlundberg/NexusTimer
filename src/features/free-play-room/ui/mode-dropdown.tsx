import { useRef } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import LayoutDashboardIcon from '@/components/ui/layout-dashboard-icon'
import type { AnimatedIconHandle } from '@/components/ui/types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { TimerMode } from '@/features/timer/model/enums'

const MODE_LABEL: Partial<Record<TimerMode, string>> = {
  [TimerMode.NORMAL]: 'HomePage.modes.normal',
  [TimerMode.MANUAL]: 'HomePage.modes.manual',
  [TimerMode.STACKMAT]: 'HomePage.modes.stackmat'
}

interface ModeDropdownProps {
  value: TimerMode
  onChange: (mode: TimerMode) => void
}

export default function ModeDropdown({ value, onChange }: ModeDropdownProps) {
  const tIndex = useTranslations('Index')
  const iconRef = useRef<AnimatedIconHandle>(null)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          data-testid="button-select-mode"
          variant="ghost"
          aria-label={tIndex('HomePage.mode')}
          title={tIndex('HomePage.mode')}
          className="group h-9 min-w-0 gap-2 px-3 text-muted-foreground pointer-coarse:h-11"
          onMouseEnter={() => iconRef.current?.startAnimation()}
          onMouseLeave={() => iconRef.current?.stopAnimation()}
        >
          <LayoutDashboardIcon ref={iconRef} />
          <span className="truncate">{MODE_LABEL[value] ? tIndex(MODE_LABEL[value]) : null}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-fit">
        <DropdownMenuLabel>{tIndex('HomePage.mode')}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={value} onValueChange={(v) => onChange(v as TimerMode)}>
          <DropdownMenuRadioItem value={TimerMode.NORMAL} data-testid="mode-normal">
            {tIndex('HomePage.modes.normal')}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value={TimerMode.MANUAL} data-testid="mode-manual">
            {tIndex('HomePage.modes.manual')}
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value={TimerMode.STACKMAT} data-testid="mode-stackmat">
            {tIndex('HomePage.modes.stackmat')}
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
