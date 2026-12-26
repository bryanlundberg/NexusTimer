import { rounded } from './contour'
import { CENTER } from './geometry'

const LIGHT = (-28 * Math.PI) / 180

const reflected = (slope: number) => 2 * slope * Math.sqrt(1 - slope * slope)

export const chromeAxis = (slope: number, radius: number, x = CENTER, y = CENTER) => {
  const reach = radius / (reflected(slope) || 0.001)
  const [dx, dy] = [Math.sin(LIGHT) * reach, -Math.cos(LIGHT) * reach]
  const tilt = 0.3 * (1 - 2 * slope * slope)
  return {
    x1: rounded(x - dx * (1 + tilt)),
    y1: rounded(y - dy * (1 + tilt)),
    x2: rounded(x + dx * (1 - tilt)),
    y2: rounded(y + dy * (1 - tilt))
  }
}
