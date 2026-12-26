import type { ReactNode } from 'react'

interface PlateCanvasProps {
  width: number
  children: ReactNode
}

export function PlateCanvas({ width, children }: PlateCanvasProps) {
  return (
    <svg viewBox={`0 0 ${width} 240`} preserveAspectRatio="xMidYMid slice" className="size-full">
      {children}
    </svg>
  )
}
