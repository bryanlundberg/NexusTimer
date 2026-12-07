import { cloneSolveCards, prefersReducedMotion } from '@/shared/lib/solveCardClones'

const CAN_WIDTH = 64
const CAN_HEIGHT = 72
const CAN_BOTTOM = 'calc(env(safe-area-inset-bottom, 0px) + 96px)'
const MOUTH_OFFSET = 30
const HOVER_PX = 56
const FLIGHT_MS = 620
const FLIGHT_DELAY_MS = 220
const STAGGER_MS = 40
const MAX_STAGGER_MS = 420
const LID_OPEN_DEG = -42

const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)'
const EASE_IN = 'cubic-bezier(0.55, 0, 1, 0.45)'

const CAN_SVG = `
<svg width="${CAN_WIDTH}" height="${CAN_HEIGHT}" viewBox="0 0 64 72" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="overflow: visible; display: block">
  <g data-lid style="transform-box: fill-box; transform-origin: 0% 100%">
    <path d="M25 9h14v7" />
    <path d="M25 16V9" />
    <path d="M8 16h48" />
  </g>
  <path d="M13 23l4 41h30l4-41z" fill="var(--card)" />
  <path d="M27 32v23M37 32v23" />
</svg>`

type Clones = NonNullable<ReturnType<typeof cloneSolveCards>>

function createCan() {
  const can = document.createElement('div')
  Object.assign(can.style, {
    position: 'absolute',
    left: '50%',
    bottom: CAN_BOTTOM,
    marginLeft: `${-CAN_WIDTH / 2}px`,
    color: 'var(--destructive)',
    filter: 'drop-shadow(0 10px 24px rgb(0 0 0 / 0.35))'
  })
  const body = document.createElement('div')
  body.style.transformOrigin = '50% 100%'
  body.innerHTML = CAN_SVG
  can.appendChild(body)
  return { can, body, lid: body.querySelector<SVGGElement>('[data-lid]') }
}

function tumble(index: number) {
  return ((index * 37) % 50) - 25
}

export function discardSolveCards(solveIds: string[]) {
  if (prefersReducedMotion() || solveIds.length === 0) return

  const cards = cloneSolveCards(solveIds)
  if (!cards) return

  play(cards)
    .catch(() => undefined)
    .finally(() => cards.layer.remove())
}

async function play(cards: Clones) {
  const { can, body, lid } = createCan()
  cards.layer.appendChild(can)

  const mouth = can.getBoundingClientRect()
  const goalX = mouth.left + mouth.width / 2
  const goalY = mouth.top + MOUTH_OFFSET

  const appear = can.animate(
    [
      { transform: 'translateY(48px) scale(0.7)', opacity: 0, easing: EASE_OUT },
      { transform: 'translateY(-6px) scale(1.03)', opacity: 1, offset: 0.65, easing: 'ease-in-out' },
      { transform: 'translateY(0) scale(1)', opacity: 1 }
    ],
    { duration: 380, fill: 'both' }
  )
  lid?.animate(
    [
      { transform: 'translateY(0) rotate(0deg)', easing: EASE_OUT },
      { transform: `translateY(-2px) rotate(${LID_OPEN_DEG - 8}deg)`, offset: 0.6, easing: 'ease-in-out' },
      { transform: `translateY(-2px) rotate(${LID_OPEN_DEG}deg)` }
    ],
    { duration: 360, delay: 160, fill: 'forwards' }
  )

  const bump = () =>
    body.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.05, 0.95)' }, { transform: 'scale(1)' }], {
      duration: 200,
      easing: EASE_OUT
    })

  const step = Math.min(STAGGER_MS, MAX_STAGGER_MS / cards.clones.length)
  const flights = cards.clones.map(({ clone, rect }, index) => {
    const dx = goalX - (rect.left + rect.width / 2)
    const dy = goalY - (rect.top + rect.height / 2)
    const spin = tumble(index)
    const flight = clone.animate(
      [
        { transform: 'translate(0, 0) rotate(0deg) scale(1)', opacity: 1, easing: EASE_OUT },
        {
          transform: `translate(${dx}px, ${dy - HOVER_PX}px) rotate(${spin}deg) scale(0.28)`,
          opacity: 1,
          offset: 0.62,
          easing: EASE_IN
        },
        { transform: `translate(${dx}px, ${dy + 8}px) rotate(${spin * 1.4}deg) scale(0.16)`, opacity: 0 }
      ],
      { duration: FLIGHT_MS, delay: FLIGHT_DELAY_MS + index * step, fill: 'both' }
    )
    return flight.finished.then(bump)
  })

  await Promise.allSettled([appear.finished, ...flights])

  await lid?.animate(
    [
      { transform: `translateY(-2px) rotate(${LID_OPEN_DEG}deg)`, easing: EASE_IN },
      { transform: 'translateY(0) rotate(4deg)', offset: 0.7, easing: EASE_OUT },
      { transform: 'translateY(0) rotate(0deg)' }
    ],
    { duration: 240, delay: 80, fill: 'forwards' }
  ).finished
  await body.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.08, 0.9)' },
      { transform: 'scale(0.98, 1.02)' },
      { transform: 'scale(1)' }
    ],
    { duration: 320, easing: EASE_OUT }
  ).finished
  await can.animate(
    [
      { transform: 'translateY(0) scale(1)', opacity: 1 },
      { transform: 'translateY(32px) scale(0.85)', opacity: 0 }
    ],
    { duration: 260, delay: 160, easing: EASE_IN, fill: 'forwards' }
  ).finished
}
