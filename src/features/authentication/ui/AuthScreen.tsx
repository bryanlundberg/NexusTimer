interface Props {
  title: string
  subtitle?: string
  footer?: React.ReactNode
  children: React.ReactNode
}

export default function AuthScreen({ title, subtitle, footer, children }: Props) {
  return (
    <div className="flex flex-1 justify-center px-5 py-8 sm:items-center sm:py-12">
      <div className="flex w-full max-w-sm flex-col gap-7">
        <header className="flex flex-col gap-2">
          <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance">{title}</h1>
          {subtitle && <p className="text-base leading-snug text-pretty">{subtitle}</p>}
        </header>
        <div className="flex flex-col gap-6">{children}</div>
        {footer}
      </div>
    </div>
  )
}
