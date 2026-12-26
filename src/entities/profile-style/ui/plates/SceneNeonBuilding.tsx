import { NEON_TONES, type NeonBuilding } from '../../lib/sceneNeon'
import { deepen, lighten } from '../../lib/shades'

interface SceneNeonBuildingProps {
  building: NeonBuilding
  facadeFill: string
  shopFill: string
}

export function SceneNeonBuilding({ building, facadeFill, shopFill }: SceneNeonBuildingProps) {
  const lit = NEON_TONES[building.tone]

  return (
    <g>
      <path d={building.side} fill={deepen('--st-c', 93)} />
      <path d={building.facade} fill={facadeFill} />
      <path d={building.shops} fill={shopFill} />
      <path d={building.awning} fill={deepen(lit, 58)} />
      <path d={building.tube} stroke={lighten(lit, 45)} strokeWidth="1.6" />
      <path d={building.windows} fill={building.isWarm ? lighten('--st-b', 40) : lighten(lit, 20)} opacity=".85" />
    </g>
  )
}
