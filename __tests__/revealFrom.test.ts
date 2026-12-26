import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { revealFrom } from '@/shared/lib/revealFrom'

const root = document.documentElement
const target = document.createElement('button')

const settle = () => new Promise((resolve) => setTimeout(resolve))

function fakeTransition() {
  let finish = () => {}
  const finished = new Promise<void>((resolve) => {
    finish = resolve
  })
  const skipTransition = vi.fn(() => finish())
  document.startViewTransition = vi.fn((commit: () => void) => {
    commit()
    return { ready: Promise.resolve(), finished, skipTransition }
  }) as never
  return { finish, skipTransition }
}

const prefersReducedMotion = (matches: boolean) =>
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches }))
  )

beforeEach(() => {
  prefersReducedMotion(false)
  root.animate = vi.fn() as never
})
afterEach(() => {
  vi.unstubAllGlobals()
  delete (document as Partial<Document>).startViewTransition
  document.body.replaceChildren()
})

describe('revealFrom', () => {
  it('changes at once where the browser has no view transitions', () => {
    const commit = vi.fn()
    revealFrom(target, commit)

    expect(commit).toHaveBeenCalledTimes(1)
    expect(root.animate).not.toHaveBeenCalled()
  })

  it('changes at once for people who prefer less motion', () => {
    fakeTransition()
    prefersReducedMotion(true)
    const commit = vi.fn()
    revealFrom(target, commit)

    expect(commit).toHaveBeenCalledTimes(1)
    expect(document.startViewTransition).not.toHaveBeenCalled()
  })

  it('opens from the element once and cleans up after itself', async () => {
    const { finish } = fakeTransition()
    const commit = vi.fn()
    revealFrom(target, commit)
    await settle()

    expect(commit).toHaveBeenCalledTimes(1)
    expect(root.animate).toHaveBeenCalledTimes(1)
    expect(root).toHaveClass('theme-switching')

    finish()
    await settle()
    expect(root).not.toHaveClass('theme-switching')
  })

  it('cuts the reveal short and passes on a tap made while it runs', async () => {
    const { skipTransition } = fakeTransition()
    const option = document.createElement('input')
    const onClick = vi.fn()
    option.addEventListener('click', onClick)
    document.body.append(option)
    document.elementFromPoint = () => option

    revealFrom(target, vi.fn())
    root.dispatchEvent(new MouseEvent('click'))
    await settle()

    expect(skipTransition).toHaveBeenCalledTimes(1)
    expect(onClick).toHaveBeenCalledTimes(1)

    root.dispatchEvent(new MouseEvent('click'))
    await settle()
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
