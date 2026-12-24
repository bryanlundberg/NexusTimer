import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'

interface Props {
  label: string
  value: string
  onChange: (value: string) => void
  length?: number
  autoFocus?: boolean
}

export default function OtpInput({ label, value, onChange, length = 6, autoFocus }: Props) {
  return (
    <InputOTP maxLength={length} value={value} onChange={onChange} autoFocus={autoFocus} aria-label={label}>
      <InputOTPGroup className="w-full">
        {Array.from({ length }, (_, index) => (
          <InputOTPSlot key={index} index={index} className="h-14 w-full min-w-0 flex-1 font-display text-2xl" />
        ))}
      </InputOTPGroup>
    </InputOTP>
  )
}
