interface TrainerStatCardProps {
  label: string
  value: string
}

export default function TrainerStatCard({ label, value }: TrainerStatCardProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13px] leading-tight text-muted-foreground">{label}</span>
      <span className="font-display text-2xl font-semibold leading-none tabular-nums">{value}</span>
    </div>
  )
}
