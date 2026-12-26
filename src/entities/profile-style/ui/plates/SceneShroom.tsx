import { tenths } from '../../lib/sceneShapes'
import type { Shroom } from '../../lib/sceneShrooms'

interface SceneShroomProps {
  shroom: Shroom
  glowFill: string
  stemFill: string
  grainColor: string
  capId: string
}

export function SceneShroom({ shroom, glowFill, stemFill, grainColor, capId }: SceneShroomProps) {
  const { x, y, width, lean, stem, grain } = shroom
  const scale = width / 100

  return (
    <g>
      <ellipse
        cx={tenths(x)}
        cy={tenths(y + 12 * scale)}
        rx={tenths(width * 1.7)}
        ry={tenths(width * 1.15)}
        fill={glowFill}
      />
      <path d={stem} fill={stemFill} />
      <path d={grain} stroke={grainColor} strokeWidth="1" opacity=".5" fill="none" />
      <g transform={`translate(${tenths(x)} ${tenths(y)}) rotate(${tenths(lean)}) scale(${scale.toFixed(2)})`}>
        <use href={`#${capId}`} />
      </g>
    </g>
  )
}
