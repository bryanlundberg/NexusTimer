import { useContext } from 'react'
import type { RefObject } from 'react'
import { useScroll } from 'motion/react'
import { LandingScrollContext } from './landingScroll'

type Offset = NonNullable<Parameters<typeof useScroll>[0]>['offset']

export function useSectionScroll(target: RefObject<HTMLElement | null>, offset: Offset) {
  const container = useContext(LandingScrollContext)
  return useScroll({ container, target, offset }).scrollYProgress
}
