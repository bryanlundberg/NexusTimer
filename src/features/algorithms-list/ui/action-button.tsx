import { type ComponentType } from 'react'
import { Button } from '@/components/ui/button'

interface ActionButtonProps {
  icon: ComponentType<{ className?: string }>
  label: string
  onClick: () => void
}

export default function ActionButton({ icon: Icon, label, onClick }: ActionButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      haptic
      className="size-11 px-0 sm:h-9 sm:w-auto sm:px-3 pointer-coarse:h-11"
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      aria-label={label}
      title={label}
    >
      <Icon className="size-4" />
      <span className="hidden sm:inline">{label}</span>
    </Button>
  )
}
