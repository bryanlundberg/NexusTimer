import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'

interface Props {
  label: string
  remaining: number
  disabled: boolean
  onClick: () => void
}

export default function ResendButton({ label, remaining, disabled, onClick }: Props) {
  const t = useTranslations('Index.Auth')

  return (
    <Button
      type="button"
      size="lg"
      variant="outline"
      onClick={onClick}
      disabled={disabled || remaining > 0}
      className="h-12 w-full text-base tabular-nums"
    >
      {remaining > 0 ? t('resend-in', { seconds: remaining }) : label}
    </Button>
  )
}
