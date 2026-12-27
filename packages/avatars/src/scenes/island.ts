import type { Brush, Scene } from '../scene'
import { shimmer, water } from '../scenery'
import { circle, group, shape, stroke } from '../shapes'

const LEAF = 'M0 0Q11.5 -9.2 25.5 3Q12.8 -1.5 0 3Z'
const BACK_LEAVES = [200, 165, 235, -20]
const FRONT_LEAVES = [-55, 20, 185, 150, 50]

function palm({ color }: Brush, x: number, y: number, scale: number, side: 1 | -1) {
  const leaves = (angles: readonly number[], fill: string) =>
    angles.map((angle) => group(`rotate(${angle})`, shape(LEAF, fill))).join('')
  const crown =
    leaves(BACK_LEAVES, color('#0c5a5c', '#1f7a4c')) +
    leaves(FRONT_LEAVES, color('#17908a', '#3fb060')) +
    circle(-1, 3, 2.6, color('#7a3a34')) +
    circle(3, 4, 2.4, color('#5a2a30'))
  return group(
    `translate(${x} ${y}) scale(${scale * side} ${scale})`,
    stroke('M0 0Q2 -26 16 -46', color('#5a2a3c', '#7a4a34'), 4.6) +
      stroke('M-1 -2Q1 -27 14.6 -45', color('#a85a4a', '#c08a5c'), 1.4) +
      group('translate(16 -47)', crown)
  )
}

export const island: Scene = {
  time: 'sunset',
  sky: ['#5a3fd0', '#e0569a', '#ff9a6e', '#ffd98a'],
  orb: { x: 66, y: 68, r: 25, sun: ['#fff3b0', '#ff7a4a'] },
  clouds: [
    [26, 34, 0.55],
    [104, 46, 0.45]
  ],
  draw(brush) {
    const { color } = brush
    return (
      water(brush, 80, [color('#ff9a7a', '#8fe4e4'), color('#a04aa0', '#2fb0d0'), color('#2a2470', '#1560a8')]) +
      shimmer(66, 83, 126, 44, color('#ffe9a0', '#ffffff'), 8) +
      shape('M22 100Q34 86 62 88Q94 88 106 100Q86 108 60 107Q36 107 22 100Z', color('#e8a05a', '#f0c07c')) +
      shape('M28 97Q40 87 62 88Q88 88 98 96Q78 93 62 97Q44 101 28 97Z', color('#ffd992', '#ffeab8')) +
      stroke('M16 103Q40 111 64 110T112 102', color('#fff0d0', '#ffffff'), 1.5, 0.8) +
      palm(brush, 58, 96, 1.22, 1) +
      palm(brush, 50, 95, 0.8, -1) +
      shape('M66 97Q70 90 76 93Q82 89 86 97Z', color('#17706c', '#2f9a5c'))
    )
  }
}
