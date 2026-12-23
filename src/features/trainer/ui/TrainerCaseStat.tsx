interface TrainerCaseStatProps {
  label: string
  value: string
}

export default function TrainerCaseStat({ label, value }: TrainerCaseStatProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <span className="text-[13px] leading-none text-muted-foreground">{label}</span>
      <span className="font-display text-xl font-semibold leading-none tabular-nums">{value}</span>
    </div>
  )
}
