import { HILLS, hillY } from '@/features/events/lib/winterScene'

type EventFenceProps = {
  from: number
  to: number
  gap: number
}

const POST_HEIGHT = 48

export function EventFence({ from, to, gap }: EventFenceProps) {
  const posts = Array.from({ length: Math.floor((to - from) / gap) + 1 }, (_, i) => {
    const x = from + i * gap
    return { x, base: hillY(HILLS.front, x) + 24 }
  })

  return (
    <g>
      {[0.35, 0.7].map((level) => (
        <path
          key={level}
          d={posts.map(({ x, base }, i) => `${i ? 'L' : 'M'}${x} ${base - POST_HEIGHT * level}`).join(' ')}
          fill="none"
          stroke="#7a4a2a"
          strokeWidth={6}
          strokeLinecap="round"
        />
      ))}
      <path
        d={posts.map(({ x, base }, i) => `${i ? 'L' : 'M'}${x} ${base - POST_HEIGHT * 0.7 - 4}`).join(' ')}
        fill="none"
        stroke="#ffffff"
        strokeWidth={3}
        strokeLinecap="round"
      />
      {posts.map(({ x, base }) => (
        <g key={x}>
          <rect x={x - 5} y={base - POST_HEIGHT} width={10} height={POST_HEIGHT} rx={2} fill="#8a5632" />
          <ellipse cx={x} cy={base - POST_HEIGHT} rx={8} ry={4.5} fill="#ffffff" />
        </g>
      ))}
    </g>
  )
}
