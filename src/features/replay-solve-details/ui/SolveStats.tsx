interface Props {
  items: { label: string; value: string | number }[]
}

export function SolveStats({ items }: Props) {
  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-3">
      {items.map(({ label, value }) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-sm">{label}</dt>
          <dd className="font-display text-2xl leading-tight font-bold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
