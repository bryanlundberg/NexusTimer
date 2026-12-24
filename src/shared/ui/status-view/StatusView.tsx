import { Nexi, type NexiState } from '@/shared/ui/nexi'

interface StatusViewProps {
  nexi: NexiState
  title: string
  description: string
  children: React.ReactNode
}

export function StatusView({ nexi, title, description, children }: StatusViewProps) {
  return (
    <div className="flex min-h-dvh grow items-center justify-center bg-background px-5 py-12 text-foreground">
      <main className="flex w-full max-w-md flex-col items-start gap-7">
        <Nexi state={nexi} size={128} aria-hidden />
        <div className="flex flex-col gap-3">
          <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance">{title}</h1>
          <p className="text-lg leading-snug text-pretty">{description}</p>
        </div>
        <div className="flex w-full flex-col gap-2">{children}</div>
      </main>
    </div>
  )
}
