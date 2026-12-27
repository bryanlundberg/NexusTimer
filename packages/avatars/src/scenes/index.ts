import type { AvatarScene } from '@nexustimer/contracts'
import type { Scene } from '../scene'
import { alpine } from './alpine'
import { aurora } from './aurora'
import { city } from './city'
import { desert } from './desert'
import { fuji } from './fuji'
import { island } from './island'
import { lighthouse } from './lighthouse'
import { moon } from './moon'
import { planet } from './planet'
import { volcano } from './volcano'
import { waterfall } from './waterfall'
import { wave } from './wave'

export const SCENES: Record<AvatarScene, Scene> = {
  alpine,
  planet,
  wave,
  desert,
  aurora,
  volcano,
  island,
  city,
  lighthouse,
  fuji,
  moon,
  waterfall
}
