'use client'

import { useId, useState } from 'react'
import { ChevronDownGlyph } from '@/components/ui/glyph-icons'

export default function AboutBlock({
  title,
  paragraphs,
  moreLabel,
  lessLabel
}: {
  title: string
  paragraphs: string[]
  moreLabel: string
  lessLabel: string
}) {
  const [open, setOpen] = useState(false)
  const id = useId()

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline"
      >
        {title}
        <span className="sr-only">{open ? lessLabel : moreLabel}</span>
        <ChevronDownGlyph className={open ? 'size-4 rotate-180' : 'size-4'} aria-hidden />
      </button>
      <div id={id} hidden={!open}>
        <div className="gap-12 space-y-4 py-3 text-sm leading-relaxed text-pretty text-muted-foreground md:columns-2">
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </div>
    </>
  )
}
