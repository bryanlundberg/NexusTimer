import { createContext, useContext, useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

// The server and the first client render must agree on the cube's time, moves and statistics.
export function useMotionPreference() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false
  )
}

export const ReducedMotionContext = createContext(false)

export function useLandingReducedMotion() {
  return useContext(ReducedMotionContext)
}
