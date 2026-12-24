export function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-semibold">{label}</span>
      <p className="font-mono text-base leading-relaxed wrap-break-word">{value}</p>
    </div>
  )
}
