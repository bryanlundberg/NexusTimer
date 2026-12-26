import { type ComponentType, lazy } from 'react'
import { PlateFade } from './PlateFade'
import type { PlateArtProps } from './types'

type Plate = ComponentType<PlateArtProps>

const lazyPlate = (load: () => Promise<Plate>) =>
  lazy(() =>
    load().then(
      (plate) => ({ default: plate }),
      (): { default: Plate } => ({ default: PlateFade })
    )
  )

export const LAZY_PLATES = {
  marble: lazyPlate(() => import('./MarblePlate').then((file) => file.MarblePlate)),
  aurora: lazyPlate(() => import('./AuroraPlate').then((file) => file.AuroraPlate)),
  canyon: lazyPlate(() => import('./CanyonPlate').then((file) => file.CanyonPlate)),
  nebula: lazyPlate(() => import('./NebulaPlate').then((file) => file.NebulaPlate)),
  current: lazyPlate(() => import('./CurrentPlate').then((file) => file.CurrentPlate)),
  cutouts: lazyPlate(() => import('./CutoutsPlate').then((file) => file.CutoutsPlate)),
  mirage: lazyPlate(() => import('./MiragePlate').then((file) => file.MiragePlate)),
  peacock: lazyPlate(() => import('./PeacockPlate').then((file) => file.PeacockPlate)),
  storm: lazyPlate(() => import('./StormPlate').then((file) => file.StormPlate)),
  ridges: lazyPlate(() => import('./RidgesPlate').then((file) => file.RidgesPlate)),
  lava: lazyPlate(() => import('./LavaPlate').then((file) => file.LavaPlate)),
  reef: lazyPlate(() => import('./ReefPlate').then((file) => file.ReefPlate)),
  'fluted-glass': lazyPlate(() => import('./FlutedGlassPlate').then((file) => file.FlutedGlassPlate)),
  'coral-maze': lazyPlate(() => import('./CoralMazePlate').then((file) => file.CoralMazePlate)),
  'ribbon-weave': lazyPlate(() => import('./RibbonWeavePlate').then((file) => file.RibbonWeavePlate)),
  'ink-bloom': lazyPlate(() => import('./InkBloomPlate').then((file) => file.InkBloomPlate)),
  riso: lazyPlate(() => import('./RisoPlate').then((file) => file.RisoPlate)),
  chrome: lazyPlate(() => import('./ChromePlate').then((file) => file.ChromePlate)),
  'string-art': lazyPlate(() => import('./StringArtPlate').then((file) => file.StringArtPlate)),
  'black-hole': lazyPlate(() => import('./BlackHolePlate').then((file) => file.BlackHolePlate)),
  'koi-pond': lazyPlate(() => import('./KoiPondPlate').then((file) => file.KoiPondPlate)),
  'dragon-gaze': lazyPlate(() => import('./DragonGazePlate').then((file) => file.DragonGazePlate)),
  'great-wave': lazyPlate(() => import('./GreatWavePlate').then((file) => file.GreatWavePlate)),
  'moon-valley': lazyPlate(() => import('./MoonValleyPlate').then((file) => file.MoonValleyPlate)),
  'glow-shrooms': lazyPlate(() => import('./GlowShroomsPlate').then((file) => file.GlowShroomsPlate)),
  'neon-rain': lazyPlate(() => import('./NeonRainPlate').then((file) => file.NeonRainPlate))
}
