import type { ReactNode } from 'react'

export function MirroredPair({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <g transform="translate(120 0) scale(-1 1)">{children}</g>
    </>
  )
}
