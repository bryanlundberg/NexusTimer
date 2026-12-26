const SWITCHING_CLASS = 'theme-switching'

let current: ViewTransition | null = null

export function revealFrom(target: Element, commit: () => void) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduceMotion) {
    commit()
    return
  }

  const root = document.documentElement
  const box = target.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))

  root.classList.add(SWITCHING_CLASS)
  const transition = document.startViewTransition(commit)
  current = transition

  // The browser sends every tap to the root while the reveal is running.
  const passTap = (tap: MouseEvent) => {
    if (tap.target !== root) return
    transition.skipTransition()
    transition.finished.then(() => {
      document.elementFromPoint(tap.clientX, tap.clientY)?.closest<HTMLElement>('a, button, input')?.click()
    })
  }
  root.addEventListener('click', passTap)

  transition.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 450, easing: 'cubic-bezier(0.2, 0, 0, 1)', pseudoElement: '::view-transition-new(root)' }
      )
    })
    .catch(() => {})
  transition.finished.finally(() => {
    root.removeEventListener('click', passTap)
    if (current === transition) root.classList.remove(SWITCHING_CLASS)
  })
}
