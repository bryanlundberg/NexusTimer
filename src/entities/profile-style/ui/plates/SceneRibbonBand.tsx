import { deepen } from '../../lib/shades'

export function SceneRibbonBand({ d }: { d: string }) {
  return (
    <>
      <path d={d} stroke={deepen('--st-c', 85)} strokeWidth="25" />
      <path d={d} stroke="currentColor" strokeWidth="21" />
      <path d={d} stroke="black" strokeOpacity=".28" strokeWidth="14" />
      <path d={d} stroke="currentColor" strokeWidth="9" />
      <path d={d} stroke="white" strokeOpacity=".6" strokeWidth="2.4" />
    </>
  )
}
