export type Stop = readonly [offset: number, color: string, opacity?: number]
export type Gradient = (stops: readonly Stop[], attributes?: string) => string
export type Paints = {
  defs: string[]
  linear: Gradient
  radial: Gradient
  clip: (shape: string, body: string) => string
}

export const ABSOLUTE = 'gradientUnits="userSpaceOnUse"'
export const DIAGONAL = 'x1="0" y1="0" x2="1" y2="1"'
export const DOWN = 'x1="0" y1="0" x2="0" y2="1"'

export function createPaints(uid: string): Paints {
  const defs: string[] = []
  const known = new Map<string, string>()

  const define = (tag: string, attributes: string, body: string) => {
    const content = `${attributes && ` ${attributes}`}>${body}</${tag}>`
    const saved = known.get(tag + content)
    if (saved) return saved
    const id = `${uid}-${known.size}`
    defs.push(`<${tag} id="${id}"${content}`)
    known.set(tag + content, `url(#${id})`)
    return `url(#${id})`
  }

  const gradient =
    (tag: string): Gradient =>
    (stops, attributes = '') =>
      define(
        tag,
        attributes,
        stops
          .map(
            ([offset, color, opacity = 1]) =>
              `<stop offset="${offset}" stop-color="${color}"${opacity === 1 ? '' : ` stop-opacity="${opacity}"`}/>`
          )
          .join('')
      )

  return {
    defs,
    linear: gradient('linearGradient'),
    radial: gradient('radialGradient'),
    clip: (shape, body) => `<g clip-path="${define('clipPath', '', shape)}">${body}</g>`
  }
}
