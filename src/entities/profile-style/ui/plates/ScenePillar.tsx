import type { Pillar } from '../../lib/sceneValley'

interface ScenePillarProps {
  pillar: Pillar
  fill: string
  rim: string
  crack: string
  crackWidth: number
  treeFill: string
  treeId: string
}

export function ScenePillar({ pillar, fill, rim, crack, crackWidth, treeFill, treeId }: ScenePillarProps) {
  return (
    <g>
      <path d={pillar.body} fill={fill} />
      <path d={pillar.glow} fill={rim} opacity=".2" />
      <path d={pillar.rim} fill={rim} opacity=".85" />
      <path d={pillar.cracks} stroke={crack} strokeWidth={crackWidth} opacity=".35" fill="none" />
      <g fill={treeFill}>
        {pillar.trees.map((transform) => (
          <use key={transform} href={`#${treeId}`} transform={transform} />
        ))}
      </g>
    </g>
  )
}
