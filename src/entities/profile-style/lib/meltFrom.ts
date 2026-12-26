const PARTS = [
  '[data-slot="sidebar-container"]',
  '[data-slot="sidebar-inset"] > nav',
  '[data-plastic] :is(.field, .btn-notch):not([data-slot="tabs"] *)'
].join()
const EASING = 'ease'

type Look = Record<string, string>

let melting: Animation | undefined

const letBlend = (name: string) => {
  try {
    CSS.registerProperty({ name, syntax: '<color>', inherits: true, initialValue: 'transparent' })
  } catch {}
}

export const visitorLook = (names: string[]): Look => {
  const { style } = document.documentElement
  return Object.fromEntries(names.map((name) => [name, style.getPropertyValue(name)]))
}

export function meltFrom(look: Look, duration: number) {
  if (melting?.pending) return

  const veil = document.createElement('div')
  veil.style.cssText = 'position:fixed;inset:0;z-index:-1;pointer-events:none'
  veil.style.backgroundColor = look['--background']
  veil.style.backgroundImage = look['--backdrop']
  document.body.style.isolation = 'isolate'
  document.body.prepend(veil)
  melting = veil.animate({ opacity: [1, 0] }, { duration, easing: EASING })
  melting.onfinish = () => veil.remove()

  if (!window.CSS?.registerProperty) return
  const colors = Object.entries(look).filter(([name, value]) => value.startsWith('oklch') && !name.startsWith('--st-'))
  for (const [name] of colors) letBlend(name)
  for (const part of document.querySelectorAll(PARTS)) {
    part.animate([{ offset: 0, ...Object.fromEntries(colors) }], { duration, easing: EASING })
  }
}
