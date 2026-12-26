import { ok, type Oklch } from '@/shared/lib/colorScheme'
import type { StyleColor } from './types'

type Accents = readonly [Oklch, Oklch, Oklch, Oklch]

export interface Colorway {
  label: string
  flood: Oklch
  accents: Accents
  onLight: Accents
}

export const COLORWAYS: Record<StyleColor, Colorway> = {
  cobalt: {
    label: 'Cobalt',
    flood: ok(0.546, 0.245, 262.881),
    accents: [ok(0.62, 0.21, 260), ok(0.82, 0.13, 208), ok(0.62, 0.22, 288), ok(0.92, 0.05, 240)],
    onLight: [ok(0.55, 0.23, 262), ok(0.68, 0.15, 222), ok(0.56, 0.25, 290), ok(0.42, 0.17, 264)]
  },
  lagoon: {
    label: 'Lagoon',
    flood: ok(0.6, 0.12, 215),
    accents: [ok(0.78, 0.14, 210), ok(0.82, 0.16, 172), ok(0.6, 0.19, 252), ok(0.93, 0.07, 190)],
    onLight: [ok(0.62, 0.12, 215), ok(0.68, 0.15, 172), ok(0.54, 0.2, 254), ok(0.42, 0.08, 220)]
  },
  arctic: {
    label: 'Arctic',
    flood: ok(0.88, 0.055, 222),
    accents: [ok(0.72, 0.14, 238), ok(0.95, 0.04, 215), ok(0.6, 0.18, 262), ok(0.84, 0.1, 200)],
    onLight: [ok(0.62, 0.17, 245), ok(0.5, 0.2, 264), ok(0.7, 0.13, 218), ok(0.4, 0.11, 262)]
  },
  jade: {
    label: 'Jade',
    flood: ok(0.596, 0.145, 163.225),
    accents: [ok(0.74, 0.17, 163), ok(0.88, 0.19, 128), ok(0.66, 0.12, 195), ok(0.94, 0.08, 155)],
    onLight: [ok(0.62, 0.15, 163), ok(0.7, 0.19, 132), ok(0.55, 0.11, 200), ok(0.41, 0.09, 165)]
  },
  toxic: {
    label: 'Toxic',
    flood: ok(0.56, 0.25, 303),
    accents: [ok(0.82, 0.24, 143), ok(0.62, 0.26, 303), ok(0.9, 0.21, 118), ok(0.74, 0.19, 318)],
    onLight: [ok(0.55, 0.26, 303), ok(0.68, 0.22, 143), ok(0.62, 0.23, 322), ok(0.38, 0.18, 300)]
  },
  volt: {
    label: 'Volt',
    flood: ok(0.88, 0.22, 124),
    accents: [ok(0.88, 0.22, 124), ok(0.78, 0.15, 200), ok(0.93, 0.18, 104), ok(0.72, 0.19, 148)],
    onLight: [ok(0.55, 0.16, 142), ok(0.56, 0.13, 212), ok(0.36, 0.08, 145), ok(0.66, 0.18, 136)]
  },
  gold: {
    label: 'Gold',
    flood: ok(0.83, 0.16, 84),
    accents: [ok(0.82, 0.16, 84), ok(0.95, 0.07, 95), ok(0.68, 0.15, 62), ok(0.88, 0.13, 90)],
    onLight: [ok(0.6, 0.18, 48), ok(0.45, 0.1, 62), ok(0.55, 0.2, 32), ok(0.68, 0.15, 70)]
  },
  ember: {
    label: 'Ember',
    flood: ok(0.77, 0.17, 58),
    accents: [ok(0.71, 0.2, 45), ok(0.86, 0.17, 88), ok(0.61, 0.23, 25), ok(0.93, 0.08, 75)],
    onLight: [ok(0.58, 0.23, 32), ok(0.42, 0.14, 28), ok(0.55, 0.23, 14), ok(0.66, 0.2, 46)]
  },
  crimson: {
    label: 'Crimson',
    flood: ok(0.577, 0.245, 27.325),
    accents: [ok(0.63, 0.24, 25), ok(0.95, 0.03, 30), ok(0.55, 0.2, 15), ok(0.78, 0.15, 45)],
    onLight: [ok(0.57, 0.24, 27), ok(0.4, 0.15, 24), ok(0.62, 0.22, 10), ok(0.68, 0.18, 45)]
  },
  sunset: {
    label: 'Sunset',
    flood: ok(0.77, 0.14, 22),
    accents: [ok(0.68, 0.22, 12), ok(0.83, 0.16, 75), ok(0.58, 0.23, 305), ok(0.76, 0.17, 45)],
    onLight: [ok(0.56, 0.24, 8), ok(0.5, 0.24, 304), ok(0.6, 0.22, 36), ok(0.42, 0.17, 335)]
  },
  bubblegum: {
    label: 'Bubblegum',
    flood: ok(0.82, 0.12, 350),
    accents: [ok(0.74, 0.19, 352), ok(0.82, 0.12, 218), ok(0.78, 0.14, 308), ok(0.93, 0.12, 100)],
    onLight: [ok(0.6, 0.24, 354), ok(0.57, 0.16, 236), ok(0.56, 0.23, 308), ok(0.44, 0.17, 352)]
  },
  orchid: {
    label: 'Orchid',
    flood: ok(0.591, 0.293, 322.896),
    accents: [ok(0.69, 0.27, 325), ok(0.8, 0.13, 210), ok(0.6, 0.25, 295), ok(0.86, 0.11, 335)],
    onLight: [ok(0.6, 0.28, 323), ok(0.62, 0.14, 218), ok(0.53, 0.27, 295), ok(0.43, 0.2, 325)]
  },
  iris: {
    label: 'Iris',
    flood: ok(0.541, 0.281, 293.009),
    accents: [ok(0.63, 0.24, 293), ok(0.78, 0.16, 335), ok(0.58, 0.22, 268), ok(0.88, 0.09, 300)],
    onLight: [ok(0.54, 0.27, 293), ok(0.64, 0.22, 335), ok(0.52, 0.23, 268), ok(0.4, 0.19, 292)]
  },
  copper: {
    label: 'Copper',
    flood: ok(0.56, 0.1, 45),
    accents: [ok(0.69, 0.12, 48), ok(0.87, 0.07, 62), ok(0.55, 0.1, 38), ok(0.94, 0.03, 75)],
    onLight: [ok(0.58, 0.12, 46), ok(0.43, 0.08, 42), ok(0.66, 0.11, 60), ok(0.5, 0.13, 34)]
  },
  graphite: {
    label: 'Graphite',
    flood: ok(0.5, 0.012, 286),
    accents: [ok(0.78, 0.01, 286), ok(0.96, 0.003, 286), ok(0.6, 0.015, 286), ok(0.87, 0.008, 286)],
    onLight: [ok(0.45, 0.014, 286), ok(0.62, 0.012, 286), ok(0.33, 0.012, 286), ok(0.74, 0.008, 286)]
  },
  classic: {
    label: 'Classic',
    flood: ok(0.88, 0.17, 97),
    accents: [ok(0.7, 0.19, 148), ok(0.64, 0.23, 27), ok(0.6, 0.2, 258), ok(0.75, 0.18, 55)],
    onLight: [ok(0.6, 0.19, 148), ok(0.58, 0.23, 27), ok(0.52, 0.2, 258), ok(0.67, 0.2, 50)]
  }
}
