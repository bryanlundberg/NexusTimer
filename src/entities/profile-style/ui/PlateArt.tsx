import type { ComponentType } from 'react'
import type { StylePlate } from '../model/types'
import type { PlateArtProps } from './plates/types'
import { BlueprintPlate } from './plates/BlueprintPlate'
import { CarbonPlate } from './plates/CarbonPlate'
import { FieldPlate } from './plates/FieldPlate'
import { HalftonePlate } from './plates/HalftonePlate'
import { IsometricPlate } from './plates/IsometricPlate'
import { MosaicPlate } from './plates/MosaicPlate'
import { NotationPlate } from './plates/NotationPlate'
import { PrismPlate } from './plates/PrismPlate'
import { SlicesPlate } from './plates/SlicesPlate'
import { SplitsPlate } from './plates/SplitsPlate'
import { StickersPlate } from './plates/StickersPlate'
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
  stickers: StickersPlate
}

interface PlateArtComponentProps extends PlateArtProps {
  plate: StylePlate
}

export function PlateArt({ plate, seed, width }: PlateArtComponentProps) {
  const Plate = PLATES[plate]
  return Plate ? <Plate seed={seed} width={width} /> : null
}
