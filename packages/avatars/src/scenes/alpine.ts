import type { Scene } from '../scene'
import { peak, pines, range } from '../scenery'
import { shape } from '../shapes'

export const alpine: Scene = {
  time: 'sunset',
  sky: ['#3a1f6e', '#c2457f', '#ff9d5c', '#ffd58a'],
  orb: { x: 84, y: 52, r: 17, sun: ['#fff7cf', '#ffc25e'] },
  clouds: [
    [22, 40, 0.6],
    [108, 34, 0.45]
  ],
  draw({ color }) {
    const far = {
      lit: color('#b8568a', '#7fa0b8'),
      dark: color('#7d3a7c', '#56789a'),
      snow: color('#ffd9cf', '#ffffff'),
      shade: color('#c78ab0', '#c4d8ec')
    }
    const near = {
      lit: color('#a04a8c', '#8496a6'),
      dark: color('#4d2570', '#4a627e'),
      snow: color('#fff3e6', '#ffffff'),
      shade: color('#b795d6', '#bcd0e8')
    }
    return (
      range([78, 70, 74, 64, 72, 66, 76, 70, 80], color('#d9708a', '#a3cbdc')) +
      peak(104, 58, 70, 50, far) +
      peak(50, 24, 104, 82, near) +
      shape('M0 96Q30 86 64 95T128 90V128H0Z', color('#351a58', '#5aa564')) +
      pines(
        [
          [8, 108, 24],
          [20, 112, 30],
          [34, 110, 22],
          [94, 110, 22],
          [106, 113, 31],
          [120, 110, 26]
        ],
        color('#170c33', '#1c5a48'),
        color('#291650', '#2f8060')
      ) +
      shape('M0 107Q34 100 64 106T128 104V128H0Z', color('#170c33', '#2f7a4c'))
    )
  }
}
