export default function AuthDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-sm before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
      {label}
    </div>
  )
}
