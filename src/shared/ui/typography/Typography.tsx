import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'
import { LegalIndex } from '@/shared/ui/typography/LegalIndex'
import { headingId } from '@/shared/ui/typography/headingId'

export function LegalBody({ children }: { children: ReactNode }) {
  const sections = Children.toArray(children)
    .filter((child): child is ReactElement<{ children: string }> => isValidElement(child) && child.type === H2)
    .map(({ props }) => ({ id: headingId(props.children), title: props.children }))

  return (
    <div className="mx-auto max-w-5xl lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
      <LegalIndex sections={sections} />
      <div className="max-w-2xl">{children}</div>
    </div>
  )
}

export function H2({ children }: { children: string }) {
  return (
    <h2
      id={headingId(children)}
      className="mt-12 mb-4 scroll-mt-6 font-display text-2xl font-bold tracking-[-0.01em] text-foreground md:text-3xl"
    >
      {children}
    </h2>
  )
}

export function Para({ children }: { children: ReactNode }) {
  return <p className="mb-4 text-[17px] leading-relaxed text-foreground text-pretty">{children}</p>
}

export function Li({ children }: { children: ReactNode }) {
  return <li className="mb-2 text-[17px] leading-relaxed text-foreground text-pretty">{children}</li>
}
