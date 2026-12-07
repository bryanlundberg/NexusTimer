import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flySolvesToTab } from '@/shared/lib/flySolvesToTab'
import { SolveTab } from '@/shared/types/enums'

const rect = (top: number) =>
  ({ left: 0, top, width: 100, height: 80, right: 100, bottom: top + 80, x: 0, y: top }) as DOMRect

function mount(cardCount: number) {
  document.body.innerHTML = `
    <button><span data-solves-tab="session">Session</span></button>
    <button><span data-solves-tab="all">History</span></button>
    ${Array.from(
      { length: cardCount },
      (_, i) => `<button data-solve-id="s${i}" data-testid="solve-grid-item-${i}">${i}</button>`
    ).join('')}
  `
  document.querySelectorAll<HTMLElement>('[data-solve-id]').forEach((node, i) => {
    node.getBoundingClientRect = () => rect(i * 90)
  })
}

const layer = () => document.body.querySelector('[aria-hidden="true"]')

describe('flySolvesToTab', () => {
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

  it('flies a clone of every visible card and removes the layer afterwards', async () => {
    mount(3)
    flySolvesToTab(SolveTab.ALL)
    expect(layer()?.children).toHaveLength(3)
    expect(layer()?.querySelector('[data-testid], [data-solve-id]')).toBeNull()
    await vi.waitFor(() => expect(layer()).toBeNull())
    expect(animate).toHaveBeenCalledTimes(4)
  })

  it('flies only the given solves', () => {
    mount(4)
    flySolvesToTab(SolveTab.SESSION, ['s1', 's3'])
    expect(layer()?.children).toHaveLength(2)
    expect(Array.from(layer()?.children ?? []).map((node) => node.textContent)).toEqual(['1', '3'])
  })

  it('does nothing with reduced motion', () => {
    reduced = true
    mount(3)
    flySolvesToTab(SolveTab.ALL)
    expect(animate).not.toHaveBeenCalled()
  })

  it('does nothing without the target tab', () => {
    mount(2)
    document.querySelector('[data-solves-tab="all"]')?.remove()
    flySolvesToTab(SolveTab.ALL)
    expect(animate).not.toHaveBeenCalled()
  })

  it('does nothing when the solve is not on screen', () => {
    mount(2)
    flySolvesToTab(SolveTab.ALL, ['missing'])
    expect(animate).not.toHaveBeenCalled()
  })
})
