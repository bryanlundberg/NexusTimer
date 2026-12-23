import { useCallback, useSyncExternalStore } from 'react'

const CHANGE_EVENT = 'nexustimer-notice-dismissed'
const dismissedNow = new Set<string>()

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange)
  return () => window.removeEventListener(CHANGE_EVENT, onChange)
}

function isDismissed(key: string) {
  if (dismissedNow.has(key)) return true
  try {
    return localStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

export function useNoticeDismissed(key: string) {
  const dismissed = useSyncExternalStore(
    subscribe,
    () => isDismissed(key),
    () => false
  )

  const dismiss = useCallback(() => {
    dismissedNow.add(key)
    try {
      localStorage.setItem(key, '1')
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }, [key])

  return { dismissed, dismiss }
}
