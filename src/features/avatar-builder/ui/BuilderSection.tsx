import type { ReactNode } from 'react'

interface BuilderSectionProps {
  title: string
  children: ReactNode
}

export function BuilderSection({ title, children }: BuilderSectionProps) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-xs font-medium text-muted-foreground">{title}</h3>
      {children}
    </section>
  )
}
