'use client'

import * as React from 'react'
import { MinusGlyph } from '@/components/ui/glyph-icons'

import { cn } from '@/shared/lib/utils'

type InputOTPContextValue = {
  value: string
  activeIndex: number
}

const InputOTPContext = React.createContext<InputOTPContextValue>({ value: '', activeIndex: -1 })

const digitsOnly = (text: string) => text.replace(/\D/g, '')

const selectSlot = (input: HTMLInputElement, index: number) => {
  const end = index < input.value.length ? index + 1 : index
  input.setSelectionRange(index, end)
}

type InputOTPProps = Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'maxLength'> & {
  maxLength: number
  value: string
  onChange: (value: string) => void
  containerClassName?: string
}

function InputOTP({
  maxLength,
  value,
  onChange,
  className,
  containerClassName,
  children,
  onFocus,
  onBlur,
  ...props
}: InputOTPProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const [focused, setFocused] = React.useState(false)
  const [caret, setCaret] = React.useState(0)

  const activeIndex = focused ? Math.min(caret, value.length, maxLength - 1) : -1

  const syncSelection = (input: HTMLInputElement) => {
    const start = Math.min(input.selectionStart ?? input.value.length, input.value.length)
    if (input.selectionStart === input.selectionEnd && start < input.value.length) selectSlot(input, start)
    setCaret(start)
  }

  const moveTo = (input: HTMLInputElement, index: number) => {
    const next = Math.max(0, Math.min(index, input.value.length))
    selectSlot(input, next)
    setCaret(next)
  }

  const slotIndexAt = (clientX: number) => {
    const slots = Array.from(containerRef.current?.querySelectorAll('[data-slot="input-otp-slot"]') ?? [])
    const index = slots.findIndex((slot) => clientX < slot.getBoundingClientRect().right)
    return index < 0 ? slots.length - 1 : index
  }

  return (
    <InputOTPContext.Provider value={{ value, activeIndex }}>
      <div
        ref={containerRef}
        data-slot="input-otp"
        className={cn('relative flex items-center gap-2 has-disabled:opacity-50', containerClassName)}
      >
        {children}
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          spellCheck={false}
          value={value}
          onChange={(event) => onChange(digitsOnly(event.target.value).slice(0, maxLength))}
          onPaste={(event) => {
            const pasted = digitsOnly(event.clipboardData.getData('text'))
            if (pasted.length < 2) return
            event.preventDefault()
            const next = pasted.slice(0, maxLength)
            onChange(next)
            setCaret(next.length)
          }}
          onSelect={(event) => syncSelection(event.currentTarget)}
          onClick={(event) => moveTo(event.currentTarget, slotIndexAt(event.clientX))}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault()
              moveTo(event.currentTarget, caret + (event.key === 'ArrowLeft' ? -1 : 1))
            }
          }}
          onFocus={(event) => {
            setFocused(true)
            onFocus?.(event)
          }}
          onBlur={(event) => {
            setFocused(false)
            onBlur?.(event)
          }}
          className={cn(
            'absolute inset-0 h-full w-full bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent disabled:cursor-not-allowed',
            className
          )}
          {...props}
        />
      </div>
    </InputOTPContext.Provider>
  )
}

function InputOTPGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="input-otp-group" className={cn('flex items-center', className)} {...props} />
}

function InputOTPSlot({
  index,
  className,
  ...props
}: React.ComponentProps<'div'> & {
  index: number
}) {
  const { value, activeIndex } = React.useContext(InputOTPContext)
  const char = value[index]
  const isActive = index === activeIndex
  const hasFakeCaret = isActive && !char

  return (
    <div
      data-slot="input-otp-slot"
      data-active={isActive}
      className={cn(
        'data-[active=true]:border-ring data-[active=true]:ring-ring/50 data-[active=true]:aria-invalid:ring-destructive/20 dark:data-[active=true]:aria-invalid:ring-destructive/40 aria-invalid:border-destructive data-[active=true]:aria-invalid:border-destructive dark:bg-input/30 border-input relative flex h-9 w-9 items-center justify-center border-y border-r text-sm transition-all outline-none first:border-l data-[active=true]:z-10 data-[active=true]:ring-[3px]',
        className
      )}
      {...props}
    >
      {char}
      {hasFakeCaret && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="animate-caret-blink bg-foreground h-4 w-px duration-1000" />
        </div>
      )}
    </div>
  )
}

function InputOTPSeparator({ ...props }: React.ComponentProps<'div'>) {
  return (
    <div data-slot="input-otp-separator" role="separator" {...props}>
      <MinusGlyph />
    </div>
  )
}

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator }
