'use client'

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'

type CollapsibleContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  contentId: string
}

const CollapsibleContext = React.createContext<CollapsibleContextValue | null>(null)

const useCollapsible = () => {
  const context = React.useContext(CollapsibleContext)
  if (!context) throw new Error('Collapsible parts must be used within a Collapsible')
  return context
}

type CollapsibleProps = React.ComponentProps<'div'> & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  asChild?: boolean
}

function Collapsible({ open: openProp, defaultOpen = false, onOpenChange, asChild, ...props }: CollapsibleProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const open = openProp ?? uncontrolledOpen
  const contentId = React.useId()

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setUncontrolledOpen(next)
    onOpenChange?.(next)
  }

  const Comp = asChild ? Slot : 'div'

  return (
    <CollapsibleContext.Provider value={{ open, setOpen, contentId }}>
      <Comp data-slot="collapsible" data-state={open ? 'open' : 'closed'} {...props} />
    </CollapsibleContext.Provider>
  )
}

type CollapsibleTriggerProps = React.ComponentProps<'button'> & { asChild?: boolean }

function CollapsibleTrigger({ asChild, onClick, ...props }: CollapsibleTriggerProps) {
  const { open, setOpen, contentId } = useCollapsible()
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      type={asChild ? undefined : 'button'}
      data-slot="collapsible-trigger"
      data-state={open ? 'open' : 'closed'}
      aria-expanded={open}
      aria-controls={contentId}
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        if (!event.defaultPrevented) setOpen(!open)
      }}
      {...props}
    />
  )
}

function CollapsibleContent(props: React.ComponentProps<'div'>) {
  const { open, contentId } = useCollapsible()
  if (!open) return null

  return <div id={contentId} data-slot="collapsible-content" data-state="open" {...props} />
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
