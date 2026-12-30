import { createContext } from 'react'
import type { RefObject } from 'react'

export const LandingScrollContext = createContext<RefObject<HTMLDivElement | null>>({ current: null })

export const LandingScrollToTopContext = createContext<(() => void) | null>(null)
