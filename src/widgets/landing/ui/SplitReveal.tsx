'use client'

import { Fragment } from 'react'
import * as m from 'motion/react-m'
import { cn } from '@/shared/lib/utils'
import { splitWords } from '../lib/splitWords'
import { useLandingReducedMotion } from '../model/useLandingReducedMotion'

type Segment = { text: string; className?: string }

const EASE = [0.16, 1, 0.3, 1] as const
const HIDDEN = { opacity: 0, y: '0.55em', rotateX: -70, filter: 'blur(12px)' }
const SHOWN = { opacity: 1, y: '0em', rotateX: 0, filter: 'blur(0px)' }

export default function SplitReveal({
  segments,
  delay = 0,
  stagger = 0.06,
  onView = false
}: {
  segments: Segment[]
  delay?: number
  stagger?: number
  onView?: boolean
}) {
  const reduce = useLandingReducedMotion()
  const words = segments.flatMap((segment, s) =>
    splitWords(segment.text).map((part, i, parts) => ({
      ...part,
      space: part.space || (i === parts.length - 1 && s < segments.length - 1),
      className: segment.className
    }))
  )
  const step = Math.min(stagger, 1.2 / Math.max(words.length, 1))

  return words.map(({ text, space, className }, i) => (
    <Fragment key={i}>
      <span className="inline-block [perspective:600px]">
        {onView ? (
          <m.span
            className={cn('inline-block origin-bottom', className)}
            initial={reduce ? false : HIDDEN}
            whileInView={SHOWN}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.9, delay: delay + i * step, ease: EASE }}
          >
            {text}
          </m.span>
        ) : (
          <span className="inline-block">
            <span className="lp-word inline-block origin-bottom" style={{ animationDelay: `${delay + i * step}s` }}>
              <span className={className}>{text}</span>
            </span>
          </span>
        )}
      </span>
      {space ? ' ' : null}
    </Fragment>
  ))
}
