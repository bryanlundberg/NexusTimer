import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { discardSolveCards } from '@/shared/lib/discardSolveCards'

const rect = (top: number) =>
  ({ left: 0, top, width: 100, height: 80, right: 100, bottom: top + 80, x: 0, y: top }) as DOMRect

function mount(cardCount: number) {
  document.body.innerHTML = Array.from(
    { length: cardCount },
    (_, i) => `<button data-solve-id="s${i}" data-testid="solve-grid-item-${i}">${i}</button>`
  ).join('')
  document.querySelectorAll<HTMLElement>('[data-solve-id]').forEach((node, i) => {
    node.getBoundingClientRect = () => rect(i * 90)
  })
}

const layer = () => document.body.querySelector('[aria-hidden="true"]')

describe('discardSolveCards', () => {
  let animate: ReturnType<typeof vi.fn>
  let reduced = false

  beforeEach(() => {
    reduced = false
    animate = vi.fn(() => ({ finished: Promise.resolve() }))
    Element.prototype.animate = animate as unknown as Element['animate']
    window.matchMedia = vi.fn(() => ({ matches: reduced })) as unknown as typeof window.matchMedia
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('throws a clone of each deleted card into a trash can and cleans up afterwards', async () => {
    mount(4)
    discardSolveCards(['s0', 's2'])
    const clones = Array.from(layer()?.querySelectorAll('button') ?? [])
    expect(clones.map((node) => node.textContent)).toEqual(['0', '2'])
    expect(layer()?.querySelector('[data-testid], [data-solve-id]')).toBeNull()
    expect(layer()?.querySelector('svg [data-lid]')).not.toBeNull()
    expect(layer()?.lastElementChild?.querySelector('svg')).not.toBeNull()
    await vi.waitFor(() => expect(layer()).toBeNull())
    expect(animate).toHaveBeenCalledTimes(9)
  })

  it('does nothing with reduced motion', () => {
    reduced = true
    mount(2)
    discardSolveCards(['s0'])
    expect(animate).not.toHaveBeenCalled()
  })

  it('does nothing when the solve is not on screen', () => {
    mount(2)
    discardSolveCards(['missing'])
    expect(animate).not.toHaveBeenCalled()
    expect(layer()).toBeNull()
  })
})
