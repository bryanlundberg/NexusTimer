import { expect, it } from 'vitest'
import { skyMix } from '@/widgets/landing/model/useSky'

it.each([
  [0, 0, 0, 0],
  [6, 0, 0.5, 1],
  [12, 0, 1, 0],
  [18, 0, 0.5, 1],
  [19, 30, 0.30866, 0.25]
])('blends the sky at %i:%i local time', (hour, minute, daylight, twilight) => {
  const mix = skyMix(new Date(2026, 0, 1, hour, minute))
  expect(mix.daylight).toBeCloseTo(daylight, 4)
  expect(mix.twilight).toBeCloseTo(twilight)
})
