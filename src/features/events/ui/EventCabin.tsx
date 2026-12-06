'use client'

import { motion } from 'motion/react'

type EventCabinProps = {
  x: number
  base: number
}

const WIDTH = 130
const HEIGHT = 80

export function EventCabin({ x, base }: EventCabinProps) {
  const left = x - WIDTH / 2
  const right = x + WIDTH / 2
  const top = base - HEIGHT
  const chimneyX = x + 30

  return (
    <g>
      <ellipse cx={x + 10} cy={base + 3} rx={WIDTH * 0.7} ry={8} fill="#b9cbe0" opacity={0.6} />

      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i}
          fill="#ffffff"
          initial={{ cx: chimneyX + 8, cy: top - 58, r: 5, opacity: 0 }}
          animate={{
            cx: [chimneyX + 8, chimneyX + 20, chimneyX + 40],
            cy: [top - 58, top - 110, top - 170],
            r: [5, 12, 20],
            opacity: [0, 0.75, 0]
          }}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeOut', delay: i * 1.5 }}
        />
      ))}

      <rect x={chimneyX} y={top - 56} width={16} height={44} fill="#6b3a22" />
      <rect x={chimneyX - 3} y={top - 60} width={22} height={7} rx={3} fill="#ffffff" />

      <rect x={left} y={top} width={WIDTH} height={HEIGHT} fill="#7a4325" />
      {[1, 2, 3, 4].map((i) => (
        <line
          key={i}
          x1={left}
          x2={right}
          y1={top + (HEIGHT / 5) * i}
          y2={top + (HEIGHT / 5) * i}
          stroke="#5f321b"
          strokeWidth={2}
        />
      ))}

      <path d={`M${left - 16} ${top + 12} L${x} ${top - 52} L${right + 16} ${top + 12} Z`} fill="#8f1d1d" />
      <path
        d={`M${left - 20} ${top + 4} L${x} ${top - 62} L${right + 20} ${top + 4} Q${right + 8} ${top + 15} ${right - 6} ${top + 7} Q${x + 34} ${top + 16} ${x + 8} ${top + 6} Q${x - 22} ${top + 15} ${left + 10} ${top + 7} Q${left - 6} ${top + 16} ${left - 20} ${top + 4} Z`}
        fill="#ffffff"
      />

      <motion.circle
        cx={x - 28}
        cy={top + 40}
        r={34}
        fill="#ffcf6b"
        animate={{ opacity: [0.22, 0.4, 0.28, 0.36, 0.22] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <rect x={x - 44} y={top + 26} width={32} height={28} fill="#ffd77a" />
      <path
        d={`M${x - 28} ${top + 26} V${top + 54} M${x - 44} ${top + 40} H${x - 12}`}
        stroke="#7a4325"
        strokeWidth={3}
      />
      <rect x={x - 46} y={top + 52} width={36} height={5} rx={2} fill="#ffffff" />

      <rect x={x + 14} y={base - 46} width={28} height={46} fill="#4a2614" />
      <circle cx={x + 36} cy={base - 22} r={2} fill="#fcd34d" />
      <circle cx={x + 28} cy={base - 34} r={7} fill="none" stroke="#15803d" strokeWidth={4} />
      <circle cx={x + 28} cy={base - 27} r={2.5} fill="#dc2626" />
    </g>
  )
}
