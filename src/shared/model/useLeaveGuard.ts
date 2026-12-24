import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

const leavesPage = (event: MouseEvent): URL | null => {
  if (event.defaultPrevented || event.button !== 0) return null
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null

  const anchor = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
  if (!anchor || (anchor.target && anchor.target !== '_self') || anchor.hasAttribute('download')) return null

  const url = new URL(anchor.href, window.location.href)
  if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return null
  return url
}

export function useLeaveGuard(active: boolean, confirmLeave: () => Promise<boolean>) {
  const router = useRouter()
  const confirmRef = useRef(confirmLeave)

  useEffect(() => {
    confirmRef.current = confirmLeave
  })

  useEffect(() => {
    if (!active) return

    const onClick = async (event: MouseEvent) => {
      const url = leavesPage(event)
      if (!url) return
      event.preventDefault()
      event.stopPropagation()
      if (await confirmRef.current()) router.push(url.pathname + url.search + url.hash)
    }

    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [active, router])
}
