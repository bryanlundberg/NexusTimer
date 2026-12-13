export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
export const span = (p: number, from: number, to: number) => clamp01((p - from) / (to - from))

export const ZOOM_IN: [number, number] = [0, 0.36]
export const CELEBRATE: [number, number] = [0.8, 0.94]
export const CLOCK: [number, number] = [0.44, 0.78]
export const SOLVE_TIME = 7.43

export const SOLUTION = ['R', 'U', "R'", 'F2', 'D', "L'"]
export const SOLVE_WINDOW: [number, number] = [0.46, 0.76]

const invert = (move: string) => (move.endsWith('2') ? move : move.endsWith("'") ? move.slice(0, -1) : `${move}'`)

export const inverseOf = (moves: string[]) => [...moves].reverse().map(invert).join(' ')

export const SCRAMBLE = inverseOf(SOLUTION)

export const moveWindow = (i: number): [number, number] => {
  const step = (SOLVE_WINDOW[1] - SOLVE_WINDOW[0]) / SOLUTION.length
  return [SOLVE_WINDOW[0] + i * step, SOLVE_WINDOW[0] + (i + 1) * step]
}

export const movesDone = (p: number) =>
  Math.min(
    SOLUTION.length,
    Math.max(0, Math.floor(span(p, SOLVE_WINDOW[0], SOLVE_WINDOW[1]) * SOLUTION.length + 0.0001))
  )

export const CAMERA = {
  at: [0, 0.4, 0.78, 1],
  longitude: [-3.4, 0.1, 0.55, 0.55 + Math.PI * 2],
  latitude: [-0.15, 0.6, 0.6, 0.6],
  distance: [10, 7.65, 7.65, 7.65]
}
