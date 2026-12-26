export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

export const phase = (value: number, from: number, to: number) => clamp((value - from) / (to - from))

export const easeIn = (value: number) => value ** 3

export const easeOut = (value: number) => 1 - (1 - value) ** 3

export const easeInOut = (value: number) => (1 - Math.cos(value * Math.PI)) / 2

export const overshoot = (value: number) => 1 + 2.7 * (value - 1) ** 3 + 1.7 * (value - 1) ** 2

export const between = (min: number, max: number) => min + Math.random() * (max - min)
