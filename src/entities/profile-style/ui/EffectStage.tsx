import type { Ref } from 'react'

export function EffectStage({ ref }: { ref?: Ref<HTMLSpanElement> }) {
  return (
    <span ref={ref} aria-hidden data-style-stage="" className="pointer-events-none absolute inset-0 overflow-clip" />
  )
}
