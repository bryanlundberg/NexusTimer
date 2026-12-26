import type { Effect, EffectRun } from './scene'

const PASS: KeyframeAnimationOptions = { duration: 1800, easing: 'cubic-bezier(0.45, 0, 0.15, 1)' }
const LEAN = 26

const light = (color: string, percent: number) => `color-mix(in oklab, var(--st-${color}) ${percent}%, transparent)`

export const sweepFinish = (finish: Element): EffectRun => ({
  animations: [finish.animate({ translate: ['0%', '50%'] }, { ...PASS, pseudoElement: '::before' })]
})

export const shine: Effect = ({ stage, width, height, artHeight }) => {
  const lean = Math.tan((LEAN * Math.PI) / 180) * height
  const band = Math.min(width * 0.8, 520)
  const beam = document.createElement('span')
  const glint = document.createElement('span')
  beam.style.cssText = `position:absolute;inset:0;overflow:clip;opacity:calc(var(--st-uv) * 1.5);mix-blend-mode:var(--st-blend);mask-image:linear-gradient(black ${artHeight - 40}px, rgb(0 0 0 / 0.12) ${artHeight}px)`
  glint.style.cssText = `position:absolute;inset-block:0;left:${-band - lean / 2}px;width:${band}px;transform:skewX(${-LEAN}deg);background:linear-gradient(90deg, transparent, ${light('a', 20)} 26%, ${light('a', 70)} 56%, ${light('ink', 80)} 57%, transparent 58% 65%, ${light('b', 62)} 66%, ${light('b', 12)} 86%, transparent)`
  beam.append(glint)
  stage.append(beam)

  const pass = glint.animate(
    { translate: ['0px', `${width + band + lean}px`] },
    { duration: 1400, easing: 'cubic-bezier(0.35, 0, 0.55, 1)' }
  )
  return { animations: [pass], layer: beam }
}
