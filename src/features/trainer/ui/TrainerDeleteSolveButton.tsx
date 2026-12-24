'use client'

import { useRef } from 'react'
import { SpinnerGlyph } from '@/components/ui/glyph-icons'
import { Button } from '@/components/ui/button'
import TrashIcon from '@/components/ui/trash-icon'
import type { AnimatedIconHandle } from '@/components/ui/types'

interface TrainerDeleteSolveButtonProps {
  label: string
  onClick: () => void
  pending?: boolean
}

export default function TrainerDeleteSolveButton({ label, onClick, pending = false }: TrainerDeleteSolveButtonProps) {
  const trashRef = useRef<AnimatedIconHandle>(null)

  return (
    <Button
      variant="ghost"
      size="icon"
      haptic
      disabled={pending}
      className="size-9 shrink-0 pointer-coarse:size-11 text-muted-foreground hover:text-destructive"
      aria-label={label}
      title={label}
      onClick={onClick}
      onMouseEnter={() => trashRef.current?.startAnimation()}
      onMouseLeave={() => trashRef.current?.stopAnimation()}
    >
      {pending ? <SpinnerGlyph className="size-4 animate-spin" /> : <TrashIcon ref={trashRef} size={18} />}
    </Button>
  )
}
