import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeProvider } from '@/components/theme-provider'
import { DEFAULT_STYLE } from '@/entities/profile-style/lib/normalizeStyle'
import { type ProfileStyle, STYLE_EFFECTS } from '@/entities/profile-style/model/types'
import { useProfileStyleStore } from '@/entities/profile-style/model/useProfileStyleStore'
import type { UserDocument } from '@/entities/user/model/user'
import { ProfileScene } from '@/widgets/people/ui/ProfileScene'

const VISITOR = { '--background': 'oklch(0.99 0.001 262)', '--backdrop': 'linear-gradient(red, blue)' }
const animate = vi.fn(function (this: Element, _frames: unknown, _timing: unknown) {
  return { pending: false, onfinish: null as null | (() => void) }
})
const user = { _id: 'user-1', name: 'Ana', username: 'ana', image: '' } as UserDocument
const root = document.documentElement

const wear = (style: Partial<ProfileStyle>) =>
  useProfileStyleStore.getState().save(user._id, { style: { ...DEFAULT_STYLE, ...style }, months: 3 })

const app = (isProfileOpen = true) => (
  <ThemeProvider attribute="class" defaultTheme="light">
    {isProfileOpen && (
      <ProfileScene user={user} header={<header>Header</header>}>
        <p>About</p>
      </ProfileScene>
    )}
  </ThemeProvider>
)

const veils = () =>
  [...document.body.querySelectorAll<HTMLElement>(':scope > div')].filter((node) => node.style.zIndex === '-1')
const blended = (selector: string) => animate.mock.calls.find((_, i) => animate.mock.contexts[i].matches(selector))

const themeSheet = () =>
  [...document.querySelectorAll('style')].find((sheet) => sheet.textContent?.startsWith(':root{'))

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.setItem('theme', 'light')
  root.className = 'light'
  useProfileStyleStore.setState({ saved: {} })
  vi.stubGlobal('matchMedia', () => ({ matches: false, addListener() {}, removeListener() {} }))
  vi.stubGlobal('CSS', { registerProperty: vi.fn() })
  Object.assign(Element.prototype, { animate })
  Object.entries(VISITOR).forEach(([name, value]) => root.style.setProperty(name, value))
})
afterEach(() => {
  cleanup()
  veils().forEach((veil) => veil.remove())
  root.removeAttribute('style')
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('profile that dresses the app', () => {
  it('paints the whole app with the style of its owner and gives it back on leaving', () => {
    wear({ plastic: 'black' })
    const { rerender } = render(app())

    expect(themeSheet()?.textContent).toMatch(/--background:[^;]+ !important/)
    expect(root.classList.contains('dark')).toBe(true)
    expect(root.style.colorScheme).toBe('dark')

    rerender(app(false))

    expect(themeSheet()).toBeUndefined()
    expect(root.classList.contains('light')).toBe(true)
    expect(root.classList.contains('dark')).toBe(false)
  })

  it('never changes the theme the visitor chose', () => {
    wear({ plastic: 'black' })
    const { rerender } = render(app())
    expect(localStorage.getItem('theme')).toBe('light')

    rerender(app(false))

    expect(localStorage.getItem('theme')).toBe('light')
  })

  it('follows a style that changes while the profile is open', () => {
    wear({ plastic: 'black' })
    render(app())
    const before = themeSheet()?.textContent

    act(() => wear({ plastic: 'white' }))

    expect(themeSheet()?.textContent).not.toBe(before)
    expect(root.classList.contains('light')).toBe(true)
  })

  it('tells the glass over the art which plastic it has to cover', () => {
    wear({ plastic: 'black' })
    const { container } = render(app())
    const plastic = () => container.querySelector('[data-plastic]')?.getAttribute('data-plastic')
    expect(plastic()).toBe('black')

    act(() => wear({ plastic: 'white' }))
    expect(plastic()).toBe('white')

    act(() => useProfileStyleStore.getState().remove(user._id))
    expect(plastic()).toBeUndefined()
  })

  it('leaves the app alone for people without a style', () => {
    render(app())

    expect(themeSheet()).toBeUndefined()
    expect(root.className).toBe('light')
  })
})

describe('change of colors around a profile', () => {
  const finish = () => animate.mock.results.forEach(({ value }) => value.onfinish?.())

  it('melts the background of the visitor into the one of the profile', () => {
    wear({ plastic: 'black' })
    render(app())

    const [veil] = veils()
    expect(document.body.firstElementChild).toBe(veil)
    expect(veil.style.backgroundColor).toBe(VISITOR['--background'])
    expect(veil.style.backgroundImage).toBe(VISITOR['--backdrop'])
    expect(veil.style.pointerEvents).toBe('none')
    expect(animate.mock.contexts[0]).toBe(veil)
    expect(animate.mock.calls[0][0]).toEqual({ opacity: [1, 0] })

    finish()
    expect(veils()).toEqual([])
  })

  it('melts the background of the profile back into the one of the visitor', () => {
    wear({ plastic: 'black' })
    const { rerender } = render(app())
    const background = /--background:([^;]+) !important/.exec(themeSheet()?.textContent ?? '')?.[1]
    finish()

    rerender(app(false))

    expect(veils().map((veil) => veil.style.backgroundColor)).toEqual([background])
    finish()
    expect(veils()).toEqual([])
  })

  it('blends the menu from the colors it had, without the ones only a profile has', () => {
    wear({ plastic: 'black' })
    const menu = document.body.appendChild(document.createElement('div'))
    menu.dataset.slot = 'sidebar-container'
    const { rerender } = render(app())

    expect(blended('[data-slot="sidebar-container"]')?.[0]).toEqual([
      { offset: 0, '--background': VISITOR['--background'] }
    ])

    animate.mockClear()
    rerender(app(false))
    const [from] = blended('[data-slot="sidebar-container"]')?.[0] as Record<string, string>[]
    menu.remove()

    expect(Object.keys(from)).toContain('--sidebar-foreground')
    expect(Object.keys(from).filter((name) => name.startsWith('--st-'))).toEqual([])
  })

  it('blends the buttons above the tabs and leaves the ones inside them', () => {
    wear({ plastic: 'black' })
    render(
      <ThemeProvider attribute="class" defaultTheme="light">
        <ProfileScene user={user} header={null}>
          <button className="field" id="action" />
          <div data-slot="tabs">
            <button className="field" id="filter" />
          </div>
        </ProfileScene>
      </ThemeProvider>
    )

    expect(blended('#action')).toBeDefined()
    expect(blended('#filter')).toBeUndefined()
  })

  it('does nothing when the profile renders again with the same style', () => {
    wear({ plastic: 'black' })
    const { rerender } = render(app())
    animate.mockClear()

    act(() => wear({ plastic: 'black' }))
    rerender(app())

    expect(animate).not.toHaveBeenCalled()
  })

  it('does nothing for people without a style', () => {
    const { rerender } = render(app())
    rerender(app(false))

    expect(animate).not.toHaveBeenCalled()
    expect(veils()).toEqual([])
  })

  it('changes at once in browsers that cannot blend custom colors', () => {
    vi.stubGlobal('CSS', {})
    wear({ plastic: 'black' })
    const menu = document.body.appendChild(document.createElement('div'))
    menu.dataset.slot = 'sidebar-container'
    render(app())
    menu.remove()

    expect(veils()).toHaveLength(1)
    expect(blended('[data-slot="sidebar-container"]')).toBeUndefined()
  })
})

describe('art behind a profile', () => {
  it.each(STYLE_EFFECTS)('stays still under a mouse or a finger with the animation %s', (effect) => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 800, 240))
    wear({ effect })
    render(app())
    animate.mockClear()
    const about = screen.getByText('About')

    fireEvent.pointerEnter(about, { clientY: 100, pointerType: 'mouse' })
    fireEvent.pointerMove(about, { clientY: 120, pointerType: 'mouse' })
    fireEvent.click(about, { clientY: 100 })

    expect(animate).not.toHaveBeenCalled()
  })
})
