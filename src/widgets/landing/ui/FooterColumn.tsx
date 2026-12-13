'use client'

import { useId, useState, type ReactNode } from 'react'
import { ChevronDownGlyph } from '@/components/ui/glyph-icons'

export default function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  const [open, setOpen] = useState(false)

  return (
    <div className="border-b border-border last:border-0 sm:border-0">
      <h3 className="font-semibold sm:mb-3 sm:text-sm sm:text-muted-foreground">
        <span className="hidden sm:inline">{title}</span>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="flex min-h-12 w-full items-center justify-between sm:hidden"
        >
          {title}
          <ChevronDownGlyph aria-hidden className={open ? 'size-4 rotate-180' : 'size-4'} />
        </button>
      </h3>
      <div id={id} className={open ? 'pb-4 sm:pb-0' : 'hidden sm:block'}>
        {children}
      </div>
    </div>
  )
}
