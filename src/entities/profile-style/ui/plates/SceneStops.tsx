import type { GradientStops } from '../../lib/sceneColors'

export function SceneStops({ stops }: { stops: GradientStops }) {
  return stops.map(([color, offset, opacity]) => (
    <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
  ))
}
