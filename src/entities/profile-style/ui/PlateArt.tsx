import { type ComponentType, Suspense } from 'react'
import type { StylePlate } from '../model/types'
import type { PlateArtProps } from './plates/types'
import { BlueprintPlate } from './plates/BlueprintPlate'
import { CarbonPlate } from './plates/CarbonPlate'
import { CircuitPlate } from './plates/CircuitPlate'
import { ClocksPlate } from './plates/ClocksPlate'
import { FieldPlate } from './plates/FieldPlate'
import { GearsPlate } from './plates/GearsPlate'
import { GlassPlate } from './plates/GlassPlate'
import { HalftonePlate } from './plates/HalftonePlate'
import { IsometricPlate } from './plates/IsometricPlate'
import { KaleidoPlate } from './plates/KaleidoPlate'
import { LAZY_PLATES } from './plates/lazyPlates'
import { LoopsPlate } from './plates/LoopsPlate'
import { MosaicPlate } from './plates/MosaicPlate'
import { NetsPlate } from './plates/NetsPlate'
import { NotationPlate } from './plates/NotationPlate'
import { PentaPlate } from './plates/PentaPlate'
import { PlateFade } from './plates/PlateFade'
import { PopPlate } from './plates/PopPlate'
import { PrismPlate } from './plates/PrismPlate'
import { RushPlate } from './plates/RushPlate'
import { SilkPlate } from './plates/SilkPlate'
import { SlicesPlate } from './plates/SlicesPlate'
import { SplitsPlate } from './plates/SplitsPlate'
import { StickersPlate } from './plates/StickersPlate'
import { TapePlate } from './plates/TapePlate'
import { TpsPlate } from './plates/TpsPlate'

const PLATES: Partial<Record<StylePlate, ComponentType<PlateArtProps>>> = {
  mosaic: MosaicPlate,
  slices: SlicesPlate,
  notation: NotationPlate,
  halftone: HalftonePlate,
  isometric: IsometricPlate,
  blueprint: BlueprintPlate,
  splits: SplitsPlate,
  carbon: CarbonPlate,
  field: FieldPlate,
  prism: PrismPlate,
  tps: TpsPlate,
  stickers: StickersPlate,
  nets: NetsPlate,
  loops: LoopsPlate,
  gears: GearsPlate,
  clocks: ClocksPlate,
  penta: PentaPlate,
  circuit: CircuitPlate,
  pop: PopPlate,
  rush: RushPlate,
  kaleido: KaleidoPlate,
  tape: TapePlate,
  silk: SilkPlate,
  glass: GlassPlate,
  ...LAZY_PLATES
}

interface PlateArtComponentProps extends PlateArtProps {
  plate: StylePlate
}

export function PlateArt({ plate, seed, width }: PlateArtComponentProps) {
  const Plate = PLATES[plate]
  return <Suspense fallback={<PlateFade />}>{Plate ? <Plate seed={seed} width={width} /> : <PlateFade />}</Suspense>
}
