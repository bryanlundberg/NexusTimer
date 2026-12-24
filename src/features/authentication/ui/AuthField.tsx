import { cn } from '@/shared/lib/utils'

type Props = React.ComponentProps<'input'> & {
  label: string
  error?: string
  hint?: string
  trailing?: React.ReactNode
}

export default function AuthField({ label, error, hint, trailing, id, className, ...props }: Props) {
  return (
    <div data-auth-row className="auth-flow-row" data-invalid={!!error}>
      <label htmlFor={id} className="auth-flow-label">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={error || hint ? `${id}-note` : undefined}
          className={cn(
            'h-7 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground/55 selection:bg-primary selection:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50',
            className
          )}
          {...props}
        />
        {trailing}
      </div>
      {(error || hint) && (
        <p id={`${id}-note`} className={cn('text-[13px]', error ? 'text-destructive' : 'text-muted-foreground')}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}
