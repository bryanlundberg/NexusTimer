import { type ComponentType, lazy } from 'react'
import type { LayeredFrameProps } from './types'

type Frame = ComponentType<LayeredFrameProps>

const lazyFrame = (load: () => Promise<Frame>) =>
  lazy(() =>
    load().then(
      (frame) => ({ default: frame }),
      (): { default: Frame } => ({ default: () => null })
    )
  )

export const LAZY_FRAMES = {
  eclipse: lazyFrame(() => import('./EclipseFrame').then((file) => file.EclipseFrame)),
  flames: lazyFrame(() => import('./FlamesFrame').then((file) => file.FlamesFrame)),
  melt: lazyFrame(() => import('./MeltFrame').then((file) => file.MeltFrame)),
  wings: lazyFrame(() => import('./WingsFrame').then((file) => file.WingsFrame)),
  serpent: lazyFrame(() => import('./SerpentFrame').then((file) => file.SerpentFrame)),
  lotus: lazyFrame(() => import('./LotusFrame').then((file) => file.LotusFrame)),
  enso: lazyFrame(() => import('./EnsoFrame').then((file) => file.EnsoFrame)),
  horns: lazyFrame(() => import('./HornsFrame').then((file) => file.HornsFrame)),
  kraken: lazyFrame(() => import('./KrakenFrame').then((file) => file.KrakenFrame)),
  zodiac: lazyFrame(() => import('./ZodiacFrame').then((file) => file.ZodiacFrame)),
  braid: lazyFrame(() => import('./BraidFrame').then((file) => file.BraidFrame)),
  glitch: lazyFrame(() => import('./GlitchFrame').then((file) => file.GlitchFrame)),
  dragon: lazyFrame(() => import('./DragonFrame').then((file) => file.DragonFrame)),
  kitsune: lazyFrame(() => import('./KitsuneFrame').then((file) => file.KitsuneFrame)),
  koi: lazyFrame(() => import('./KoiFrame').then((file) => file.KoiFrame)),
  moth: lazyFrame(() => import('./MothFrame').then((file) => file.MothFrame)),
  briar: lazyFrame(() => import('./BriarFrame').then((file) => file.BriarFrame)),
  reaper: lazyFrame(() => import('./ReaperFrame').then((file) => file.ReaperFrame)),
  jester: lazyFrame(() => import('./JesterFrame').then((file) => file.JesterFrame)),
  mercury: lazyFrame(() => import('./MercuryFrame').then((file) => file.MercuryFrame)),
  'neon-sign': lazyFrame(() => import('./NeonSignFrame').then((file) => file.NeonSignFrame)),
  kintsugi: lazyFrame(() => import('./KintsugiFrame').then((file) => file.KintsugiFrame)),
  impossible: lazyFrame(() => import('./ImpossibleFrame').then((file) => file.ImpossibleFrame)),
  moebius: lazyFrame(() => import('./MoebiusFrame').then((file) => file.MoebiusFrame)),
  deco: lazyFrame(() => import('./DecoFrame').then((file) => file.DecoFrame)),
  vinyl: lazyFrame(() => import('./VinylFrame').then((file) => file.VinylFrame))
}
