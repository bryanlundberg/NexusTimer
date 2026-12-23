'use client'

import { useEffect, useRef, useState } from 'react'
import AlgorithmRender from '@/shared/ui/puzzle/AlgorithmRender'
import type { ALGORITHM_SET } from '@/shared/const/algorithms-sets'

const DEFAULT_SIZE = 68

export default function MethodThumbnail({ set, size = DEFAULT_SIZE }: { set: ALGORITHM_SET; size?: number }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = containerRef.current
    if (!el || inView) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [inView])

  const firstMoves = set.algorithms[0]?.algs[0]?.moves
  const config = { puzzle: set.puzzle, viz: set.viz, alg: firstMoves ?? '' }

  return (
    <div ref={containerRef} className="flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      {inView && firstMoves ? (
        <AlgorithmRender config={config} width={size} height={size} />
      ) : (
        <div className="size-full animate-pulse bg-muted/50" />
      )}
    </div>
  )
}
