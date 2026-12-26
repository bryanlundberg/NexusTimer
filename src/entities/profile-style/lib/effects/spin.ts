import { easeOut, phase } from './curves'
import { fadeOverText, paint } from './paint'
import { readColors, type Effect } from './scene'

const QUARTERS = [1, 2, 3, 4]
const DURATION = 380 * QUARTERS.length
const TURN_END = 0.52
const EASE = 'cubic-bezier(0.5, 0, 0.2, 1)'

const STEPS: Keyframe[] = [
  { rotate: '0deg', easing: EASE },
  ...QUARTERS.flatMap((quarter): Keyframe[] => {
    const at = (part: number) => (quarter - 1 + part) / QUARTERS.length
    return [
      { rotate: `${quarter * 90 + 9}deg`, offset: at(TURN_END), easing: 'ease-out' },
      { rotate: `${quarter * 90}deg`, offset: at(0.72), easing: 'linear' },
      { rotate: `${quarter * 90}deg`, offset: at(1), easing: EASE }
    ]
  })
]

export const spin: Effect = (scene) => {
  const { avatar, frames, center } = scene
  if (!avatar) return { animations: [] }

  const { x, y, outer } = center
  const { accents } = readColors(scene)
  const line = Math.max(3, outer * 0.07)
  const turned = (frames.length ? frames : [avatar]).map((part) => part.animate(STEPS, DURATION))

  const trails = paint(scene, DURATION, fadeOverText(scene), (context, progress) => {
    const quarter = Math.min(QUARTERS.length - 1, Math.floor(progress * QUARTERS.length))
    const local = progress * QUARTERS.length - quarter
    const sweep = easeOut(phase(local, 0.04, TURN_END))
    const fade = 1 - phase(local, 0.4, 0.95)
    if (!sweep || !fade) return

    accents.forEach((accent, arm) => {
      const head = (arm * Math.PI) / 2 + (sweep * Math.PI) / 2 - Math.PI / 4
      const tail = head - sweep * (1 - phase(local, 0.45, 0.95) * 0.7) * 1.25
      context.strokeStyle = accent
      context.globalAlpha = fade
      context.lineWidth = line
      context.beginPath()
      context.arc(x, y, outer + line, tail, head)
      context.stroke()
      context.globalAlpha = fade * 0.45
      context.lineWidth = line / 2
      context.beginPath()
      context.arc(x, y, outer + line * 2.4, tail - 0.1, head - 0.3)
      context.stroke()
    })
  })

  return { ...trails, animations: [...turned, ...trails.animations] }
}
