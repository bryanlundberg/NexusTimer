import { type ComponentType, Suspense } from 'react'
import type { StyleFrame } from '../model/types'
import type { FrameArtProps, LayeredFrameProps } from './frames/types'
import { CoreFrame } from './frames/CoreFrame'
import { HaloFrame } from './frames/HaloFrame'
import { LaurelFrame } from './frames/LaurelFrame'
import { LayerFrame } from './frames/LayerFrame'
import { LAZY_FRAMES } from './frames/lazyFrames'
import { MaglevFrame } from './frames/MaglevFrame'
import { MegaminxFrame } from './frames/MegaminxFrame'
import { NexusFrame } from './frames/NexusFrame'
import { NotationFrame } from './frames/NotationFrame'
import { OrbitFrame } from './frames/OrbitFrame'
import { PulseFrame } from './frames/PulseFrame'
import { PyraminxFrame } from './frames/PyraminxFrame'
import { ReticleFrame } from './frames/ReticleFrame'
import { ShardsFrame } from './frames/ShardsFrame'
import { SquareOneFrame } from './frames/SquareOneFrame'
import { StackmatFrame } from './frames/StackmatFrame'

const RINGS: Partial<Record<StyleFrame, ComponentType<FrameArtProps>>> = {
  halo: HaloFrame,
  reticle: ReticleFrame,
  layer: LayerFrame,
  nexus: NexusFrame,
  stackmat: StackmatFrame,
  core: CoreFrame,
  maglev: MaglevFrame,
  square1: SquareOneFrame,
  megaminx: MegaminxFrame,
  pyraminx: PyraminxFrame,
  notation: NotationFrame,
  pulse: PulseFrame,
  laurel: LaurelFrame,
  shards: ShardsFrame
}

const LAYERED: Partial<Record<StyleFrame, ComponentType<LayeredFrameProps>>> = { orbit: OrbitFrame, ...LAZY_FRAMES }

interface AvatarFrameProps {
  frame: StyleFrame
  layer: 'back' | 'front'
  seed: string
}

export function AvatarFrame({ frame, layer, seed }: AvatarFrameProps) {
  const Layered = LAYERED[frame]
  if (Layered) {
    return (
      <Suspense>
        <Layered layer={layer} />
      </Suspense>
    )
  }
  if (layer === 'front') return null

  const Ring = RINGS[frame]
  return Ring ? <Ring seed={seed} /> : null
}
