import type { ReactNode } from 'react'

export default function SnapRow({ children }: { children: ReactNode }) {
  return (
    <div className="relative -mx-6 mt-10 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-2 [scrollbar-width:none] max-md:*:w-[84vw] max-md:*:max-w-96 max-md:*:shrink-0 max-md:*:snap-start max-md:*:border max-md:*:border-border md:mx-0 md:mt-20 md:grid md:grid-cols-3 md:gap-px md:overflow-visible md:border-y md:border-border md:bg-border md:p-0">
      {children}
    </div>
  )
}
