import type { Scene } from '../scene'
import { ellipse, group, shape, stroke } from '../shapes'

const cactus = (x: number, y: number, scale: number, body: string, shine: string) =>
  group(
    `translate(${x} ${y}) scale(${scale})`,
    stroke('M0 0V-34M0 -12H-10V-23M0 -17H9V-27', body, 6.5) +
      stroke('M-1.6 0V-34M-11.6 -14V-23M7.4 -19V-27', shine, 1.4)
  )

export const desert: Scene = {
  time: 'sunset',
  sky: ['#0f6b7c', '#4fb39a', '#ffd98a', '#ffb35c'],
  orb: { x: 46, y: 54, r: 20, sun: ['#fffbe0', '#ffe08a'] },
  clouds: [
    [28, 28, 0.5],
    [84, 22, 0.4]
  ],
  draw({ color }) {
    return (
      stroke('M96 30q4 -4 8 0q4 -4 8 0M86 40q3 -3 6 0q3 -3 6 0', color('#0e4a58'), 1.4) +
      shape('M66 74L74 46H82L85 54H100L104 74Z', color('#d9744e', '#e0855c')) +
      shape('M74 46H82L85 54H100L104 74H88L84 60L78 56Z', color('#a8483f', '#b8604c')) +
      shape('M8 76L12 60H28L33 76Z', color('#e08a58')) +
      shape('M22 60H28L33 76H25Z', color('#b8543f')) +
      shape('M0 76Q40 66 70 74T128 70V128H0Z', color('#f7a653', '#f8bd72')) +
      shape('M0 92Q24 72 50 78Q80 84 98 76Q84 92 56 98Q24 106 0 104Z', color('#ffc872', '#ffdc98')) +
      shape('M50 78Q80 84 98 76Q116 74 128 80V128H40Q72 104 56 92Q48 84 50 78Z', color('#c95f3e', '#e09a5c')) +
      shape('M0 100Q34 92 58 104Q88 116 128 98V128H0Z', color('#e2813f', '#f2b062')) +
      shape('M58 104Q88 116 128 98V128H50Q78 118 58 104Z', color('#8f3a38', '#c47a48')) +
      ellipse(100, 105, 16, 2, '#5a2030', 0.4) +
      cactus(94, 104, 1.15, color('#123f3c', '#1f7a50'), color('#3f8f66', '#6fc47c')) +
      cactus(26, 102, 0.6, color('#2a5a48', '#2f8a58'), color('#5fa070', '#7fd088'))
    )
  }
}
