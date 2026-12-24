import SelectMark from '@/widgets/transfer-solves/ui/SelectMark'

interface TransferDayRowProps {
  label: string
  count: number
  selected: boolean
  onToggle: () => void
}

export default function TransferDayRow({ label, count, selected, onToggle }: TransferDayRowProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={selected}
      onClick={onToggle}
      className="flex h-full w-full items-end gap-4 border-b px-3 pb-2.5 text-left text-base font-semibold outline-none hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:bg-foreground/10"
    >
      <SelectMark selected={selected} />
      {label}
      <span className="ms-auto tabular-nums">{count}</span>
    </button>
  )
}
