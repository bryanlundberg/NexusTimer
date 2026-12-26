import { STYLE_SETS } from '@/features/profile-style-studio/model/styleSets'

const styleOf = (id: string) => STYLE_SETS.find((set) => set.id === id)!

const cuber = (name: string, country: string, goal: string, months: number, setId: string) => ({
  user: {
    _id: name.toLowerCase(),
    name,
    username: name.toLowerCase(),
    image: `/landing/nexi-${name.toLowerCase()}.svg`,
    country
  },
  goal,
  months,
  set: styleOf(setId)
})

export const SHOWCASE_CUBERS = [
  cuber('Ori', 'MX', 'sub-10', 12, 'dragon-lair'),
  cuber('Mago', 'JP', 'sub-15', 3, 'koi-garden'),
  cuber('Tito', 'BR', 'sub-7', 36, 'event-horizon'),
  cuber('Vega', 'ES', 'sub-20', 6, 'fairy-ring')
]

export type ShowcaseCuber = (typeof SHOWCASE_CUBERS)[number]
