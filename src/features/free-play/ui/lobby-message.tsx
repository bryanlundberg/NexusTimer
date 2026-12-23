import type * as React from 'react'

interface LobbyMessageProps {
  title: string
  description: string
  children: React.ReactNode
}

export default function LobbyMessage({ title, description, children }: LobbyMessageProps) {
  return (
    <section className="border-t border-border/50 pt-6">
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-1 max-w-prose text-[15px] leading-relaxed text-pretty text-muted-foreground">{description}</p>
      <div className="mt-5">{children}</div>
    </section>
  )
}
