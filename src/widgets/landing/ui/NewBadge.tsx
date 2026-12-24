export default function NewBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex h-5 shrink-0 items-center rounded-full bg-[oklch(0.56_0.22_27)] px-1.5 text-xs font-semibold leading-none text-white">
      {label}
    </span>
  )
}
