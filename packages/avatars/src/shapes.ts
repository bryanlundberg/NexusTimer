const n = (value: number) => +value.toFixed(2)

const opaque = (opacity: number) => (opacity === 1 ? '' : ` opacity="${n(opacity)}"`)

export const shape = (d: string, fill: string, opacity = 1) => `<path d="${d}" fill="${fill}"${opaque(opacity)}/>`

export const stroke = (d: string, color: string, width: number, opacity = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${opaque(opacity)}/>`

export const circle = (x: number, y: number, r: number, fill: string, opacity = 1) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${opaque(opacity)}/>`

export const ellipse = (x: number, y: number, rx: number, ry: number, fill: string, opacity = 1) =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${opaque(opacity)}/>`

export const rect = (x: number, y: number, width: number, height: number, fill: string) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" fill="${fill}"/>`

export const group = (transform: string, body: string) => `<g transform="${transform}">${body}</g>`

export type Dot = readonly [x: number, y: number, r: number]

export const dots = (all: readonly Dot[], fill: string, opacity = 1) =>
  all.map(([x, y, r]) => circle(x, y, r, fill, opacity)).join('')

export const polyline = (points: readonly (readonly [number, number])[]) =>
  `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}`

export const polygon = (points: readonly (readonly [number, number])[]) => `${polyline(points)}Z`
