import type { Facet } from './medal-geometry'

const SHADES = ['--metal-5', '--metal-4', '--metal-3', '--metal-2', '--metal-1']
const UV_HUES = ['#4ce6ff', '#5b8cff', '#a05bff', '#ff5bd0', '#ff9a4c', '#ffe45b', '#6bf08a', '#35e3c8']

export const UV_TRACK = ['#1fc3ee', '#5a86ff', '#a266ff', '#f45bcb', '#ff8f45', '#1fce9b']

export const metalFill = ({ light }: Facet) =>
  `var(${SHADES[Math.min(SHADES.length - 1, Math.max(0, Math.round((light + 1) * 2)))]})`

export const uvFill = ({ light }: Facet, index: number, count: number) => {
  const hue = UV_HUES[Math.round((index / count) * UV_HUES.length) % UV_HUES.length]
  return light >= 0
    ? `color-mix(in oklab, ${hue}, white ${Math.round(light * 55)}%)`
    : `color-mix(in oklab, ${hue}, #1c1740 ${Math.round(-light * 55)}%)`
}

export const enamelFill = ({ light }: Facet) => ({
  fill: light >= 0 ? 'white' : 'black',
  fillOpacity: Math.abs(light) * 0.2
})
