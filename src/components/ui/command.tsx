'use client'

import * as React from 'react'
import { SearchGlyph } from '@/components/ui/glyph-icons'

import { cn } from '@/shared/lib/utils'

type CommandContextValue = {
  active: string | null
  setActive: (value: string | null) => void
  baseId: string
}

const CommandContext = React.createContext<CommandContextValue | null>(null)

const useCommand = () => {
  const context = React.useContext(CommandContext)
  if (!context) throw new Error('Command parts must be used within a Command')
  return context
}

const ITEM_SELECTOR = '[data-command-item]:not([data-disabled="true"])'
const optionId = (baseId: string, value: string) => `${baseId}-option-${value}`

function Command({ className, onKeyDown, ...props }: React.ComponentProps<'div'>) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [active, setActive] = React.useState<string | null>(null)
  const baseId = React.useId()

  const items = () => Array.from(rootRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? [])

  React.useLayoutEffect(() => {
    if (active !== null) return
    const first = items()[0]?.dataset.value
    if (first) setActive(first)
  })

  const move = (offset: number) => {
    const list = items()
    if (list.length === 0) return
    const current = list.findIndex((item) => item.dataset.value === active)
    const next = current < 0 ? 0 : Math.min(list.length - 1, Math.max(0, current + offset))
    setActive(list[next].dataset.value ?? null)
    list[next].scrollIntoView({ block: 'nearest' })
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented || event.nativeEvent.isComposing) return

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      move(event.key === 'ArrowDown' ? 1 : -1)
    } else if (event.key === 'Enter') {
      const list = items()
      const target = list.find((item) => item.dataset.value === active) ?? list[0]
      if (!target) return
      event.preventDefault()
      target.click()
    }
  }

  return (
    <CommandContext.Provider value={{ active, setActive, baseId }}>
      <div
        ref={rootRef}
        data-slot="command"
        className={cn('flex h-full w-full flex-col overflow-hidden bg-popover text-popover-foreground', className)}
        onKeyDown={handleKeyDown}
        {...props}
      />
    </CommandContext.Provider>
  )
}

type CommandInputProps = Omit<React.ComponentProps<'input'>, 'value' | 'onChange'> & {
  value?: string
  onValueChange?: (value: string) => void
}

function CommandInput({ className, value, onValueChange, ...props }: CommandInputProps) {
  const { active, setActive, baseId } = useCommand()

  return (
    <div className="flex items-center border-b px-3">
      <SearchGlyph className="mr-2 h-4 w-4 shrink-0 opacity-50" />
      <input
        type="text"
        role="combobox"
        aria-expanded
        aria-autocomplete="list"
        aria-controls={`${baseId}-list`}
        aria-activedescendant={active ? optionId(baseId, active) : undefined}
        autoComplete="off"
        spellCheck={false}
        value={value}
        onChange={(event) => {
          setActive(null)
          onValueChange?.(event.target.value)
        }}
        className={cn(
          'flex h-10 w-full bg-transparent py-3 text-base outline-none sm:text-sm placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        {...props}
      />
    </div>
  )
}

function CommandList({ className, ...props }: React.ComponentProps<'div'>) {
  const { baseId } = useCommand()

  return (
    <div
      id={`${baseId}-list`}
      role="listbox"
      className={cn('max-h-[300px] overflow-y-auto overflow-x-hidden', className)}
      {...props}
    />
  )
}

function CommandEmpty({ className, ...props }: React.ComponentProps<'div'>) {
  return <div role="presentation" className={cn('py-6 text-center text-sm', className)} {...props} />
}

type CommandItemProps = Omit<React.ComponentProps<'div'>, 'onSelect'> & {
  value: string
  disabled?: boolean
  onSelect?: (value: string) => void
}

function CommandItem({ className, value, disabled = false, onSelect, ...props }: CommandItemProps) {
  const { active, setActive, baseId } = useCommand()
  const selected = active === value

  return (
    <div
      id={optionId(baseId, value)}
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      data-command-item=""
      data-value={value}
      data-selected={selected}
      data-disabled={disabled}
      onPointerMove={() => {
        if (!disabled && !selected) setActive(value)
      }}
      onClick={() => {
        if (!disabled) onSelect?.(value)
      }}
      className={cn(
        'relative flex cursor-default gap-2 select-none items-center px-2 py-1.5 text-sm outline-none data-[disabled=true]:pointer-events-none data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
        className
      )}
      {...props}
    />
  )
}

export { Command, CommandInput, CommandList, CommandEmpty, CommandItem }
