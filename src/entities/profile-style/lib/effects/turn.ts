import type { Effect } from './scene'

const LAYERS = 3
const TURN = 640
const STAGGER = 260
const OPEN = 100
const CLOSE = 160
const TOTAL = OPEN + TURN + STAGGER * (LAYERS - 1) + CLOSE

const place = (css: string) => {
  const element = document.createElement('span')
  element.style.cssText = `position:absolute;${css}`
  return element
}

export const turn: Effect = ({ stage, plate }) => {
  const art = plate.firstElementChild
  if (!art) return { animations: [] }

  const { offsetWidth: width, offsetHeight: height } = plate
  const cutAt = (layer: number) => Math.round((height * layer) / LAYERS)
  const axis = `transform-origin:50% 50% ${-width / 2}px`
  const shade = `brightness(${getComputedStyle(stage).colorScheme === 'light' ? 0.8 : 0.4})`
  const cube = place(`inset:0;overflow:hidden;perspective:${width * 12}px`)
  const animations = [art.animate({ opacity: [0, 0] }, TOTAL)]
  plate.append(cube)

  for (let layer = 0; layer < LAYERS; layer++) {
    const way = layer % 2 ? -1 : 1
    const top = cutAt(layer)
    const timing: KeyframeAnimationOptions = {
      duration: TURN,
      delay: OPEN + layer * STAGGER,
      easing: 'cubic-bezier(0.6, 0, 0.15, 1)',
      fill: 'both'
    }
    const bar = place(
      `inset-inline:0;top:${top}px;height:${cutAt(layer + 1) - top}px;transform-style:preserve-3d;${axis}`
    )
    cube.append(bar)

    const [front, next] = [0, 90 * way].map((degrees) => {
      const face = place(`inset:0;overflow:hidden;backface-visibility:hidden;${axis};transform:rotateY(${degrees}deg)`)
      const copy = place(`inset-inline:0;top:${-top}px;height:${height}px`)
      copy.append(art.cloneNode(true))
      face.append(copy)
      bar.append(face)
      return face
    })

    animations.push(
      bar.animate({ transform: ['rotateY(0deg)', `rotateY(${-90 * way}deg)`] }, timing),
      front.animate({ filter: ['brightness(1)', shade] }, timing),
      next.animate({ filter: [shade, 'brightness(1)'] }, timing)
    )
  }

  for (let cut = 1; cut < LAYERS; cut++) {
    const line = place(`inset-inline:0;top:${cutAt(cut) - 1}px;height:3px;background:var(--st-body-lo)`)
    cube.append(line)
    animations.push(
      line.animate({ opacity: [0, 1, 1, 0], offset: [0, OPEN / TOTAL, 1 - CLOSE / TOTAL, 1] }, { duration: TOTAL })
    )
  }

  return { animations, layer: cube }
}
