import { blend } from '../../lib/sceneColors'
import type { KoiFish } from '../../lib/sceneKoi'
import { tenths } from '../../lib/sceneShapes'
import { deepen, lighten } from '../../lib/shades'

const COATS = [
  { skin: 'white', mark: blend('--st-d', '--st-b', 60), accent: deepen('--st-c', 70) },
  { skin: 'var(--st-b)', mark: deepen('--st-c', 64), accent: 'white' },
  { skin: deepen('--st-c', 62), mark: lighten('--st-b', 20), accent: 'white' }
]

interface SceneKoiFishProps {
  fish: KoiFish
  clipId: string
  scalesId: string
}

export function SceneKoiFish({ fish, clipId, scalesId }: SceneKoiFishProps) {
  const { skin, mark, accent } = COATS[fish.kind]

  return (
    <g transform={fish.transform}>
      <clipPath id={clipId}>
        <path d={fish.body} />
      </clipPath>
      <g fill="color-mix(in oklab, white, var(--st-b) 14%)" opacity=".72">
        {fish.fins.map((d, index) => (
          <path key={index} d={d} />
        ))}
      </g>
      <path d={fish.rays} stroke={mark} strokeWidth="1.1" opacity=".55" fill="none" />
      <path d={fish.body} fill={skin} />
      <g clipPath={`url(#${clipId})`}>
        {fish.patches.map((d, index) => (
          <path key={index} fill={index === 2 ? accent : mark} d={d} />
        ))}
        <rect x="-90" y="-80" width="160" height="160" fill={`url(#${scalesId})`} />
        <path d={fish.shadow} stroke={deepen('--st-c', 70)} strokeWidth="5" opacity=".3" fill="none" />
      </g>
      <path d={fish.dorsal} fill="white" opacity=".85" stroke={mark} strokeWidth=".8" />
      <path d={fish.shine} stroke="white" strokeWidth="2" opacity=".75" fill="none" strokeLinecap="round" />
      {fish.eyes.map(([x, y], index) => (
        <circle key={index} cx={tenths(x)} cy={tenths(y)} r="1.7" fill="black" />
      ))}
      <path d={fish.whiskers} stroke={skin} strokeWidth="1" fill="none" />
    </g>
  )
}
