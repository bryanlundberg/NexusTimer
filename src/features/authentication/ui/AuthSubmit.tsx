import { Button } from '@/components/ui/button'
import { SpinnerGlyph } from '@/components/ui/glyph-icons'

interface Props {
  label: string
  isLoading: boolean
  disabled?: boolean
}

export default function AuthSubmit({ label, isLoading, disabled }: Props) {
  return (
    <Button
      type="submit"
      size="lg"
      disabled={isLoading || disabled}
      aria-busy={isLoading}
      className="h-12 w-full gap-2 text-base"
    >
      {isLoading && <SpinnerGlyph className="size-5 animate-spin" />}
      {label}
    </Button>
  )
}
