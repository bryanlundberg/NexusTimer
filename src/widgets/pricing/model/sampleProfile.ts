import { STYLE_SETS } from '@/features/profile-style-studio/model/styleSets'

const DEMO_SETS = [
  'cathedral',
  'world-record',
  'neon-sign',
  'red-carpet',
  'mermaid',
  'first-frost',
  'motherboard',
  'kaleidoscope',
  'caution-tape',
  'cube-pop',
  'candy-shop',
  'solved'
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
