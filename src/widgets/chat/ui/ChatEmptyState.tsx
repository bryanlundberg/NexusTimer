interface Props {
  title: string
  description?: string
  action?: React.ReactNode
}

export function ChatEmptyState({ title, description, action }: Props) {
  return (
    <div className="flex max-w-md flex-col items-start gap-5 p-4 md:p-6">
      <div className="flex flex-col gap-1.5">
        <p className="font-display text-xl font-bold tracking-tight">{title}</p>
        {description && <p className="text-[15px] text-muted-foreground">{description}</p>}
      </div>

      {action}
    </div>
  )
}
