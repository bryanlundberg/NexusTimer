export interface EffectScene {
  stage: HTMLElement
  plate: HTMLElement
  avatar: HTMLElement | null
  frames: HTMLElement[]
  width: number
  height: number
  artHeight: number
  center: { x: number; y: number; radius: number; outer: number }
}

export interface EffectRun {
  animations: Animation[]
  layer?: HTMLElement
}

export type Effect = (scene: EffectScene) => EffectRun

const FRAME_REACH = 60 / 42

export function findScene(surface: Element): EffectScene | null {
  const stage = surface.querySelector<HTMLElement>('[data-style-stage]')
  const plate = surface.querySelector<HTMLElement>('[data-style-plate]')
  if (!stage?.offsetWidth || !plate) return null

  const framed = surface.querySelector<HTMLElement>('[data-style-avatar]')
  const avatar = framed ?? surface.querySelector<HTMLElement>('[data-slot="avatar"]')
  const { offsetWidth: width, offsetHeight: height } = stage
  const from = stage.getBoundingClientRect()
  const to = (avatar ?? stage).getBoundingClientRect()
  const zoom = from.width / width || 1
  const radius = avatar ? to.width / 2 / zoom : height * 0.24
  const textStart = parseFloat(getComputedStyle(stage).getPropertyValue('--finish-fade'))

  return {
    stage,
    plate,
    avatar,
    frames: framed ? [...framed.querySelectorAll<HTMLElement>('[data-style-frame]')] : [],
    width,
    height,
    artHeight: Math.min(height, textStart || height),
    center: {
      x: (to.left + to.width / 2 - from.left) / zoom,
      y: (to.top + to.height / 2 - from.top) / zoom,
      radius,
      outer: framed ? radius * FRAME_REACH : radius
    }
  }
}

export function readColors({ stage }: Pick<EffectScene, 'stage'>) {
  const css = getComputedStyle(stage)
  const read = (name: string) => css.getPropertyValue(`--st-${name}`).trim()
  const accents = ['a', 'b', 'c', 'd'].map(read)
  const ink = read('ink')
  return { accents, ink, body: read('body'), spark: css.colorScheme === 'light' ? accents[0] : ink }
}
