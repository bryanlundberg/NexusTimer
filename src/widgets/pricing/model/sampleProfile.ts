import { STYLE_SETS } from '@/features/profile-style-studio/model/styleSets'

const DEMO_SETS = [
  'event-horizon',
  'dragon-lair',
  'koi-garden',
  'fairy-ring',
  'molten-gold',
  'downtown',
  'deep-water',
  'paper-theater',
  'first-frost',
  'full-moon',
  'rose-garden',
  'quicksilver'
]

export const PRICING_SETS = STYLE_SETS.filter(({ id }) => DEMO_SETS.includes(id)).sort(
  (a, b) => DEMO_SETS.indexOf(a.id) - DEMO_SETS.indexOf(b.id)
)

export const SAMPLE_MONTHS = 12

export const SAMPLE_PROFILE = {
  _id: 'nexi',
  name: 'Nexi',
  username: 'nexi',
  image: '/landing/nexi.svg',
  method: 'cfop',
  goal: 'sub-10'
} as const
