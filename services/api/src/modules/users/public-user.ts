import { type Layers, type Plus, type ProfileStyle, type PublicUser, isCubingMethod } from '@nexustimer/contracts'

type StyleFields = { plus?: Plus | null; profileStyle?: ProfileStyle | null }

type ProfileFields = StyleFields & {
  name: string
  username: string
  image: string
  country?: string | null
  pronoun?: string | null
  goal?: string | null
  method?: string | null
  mainColors?: Layers[] | null
  wcaId?: string | null
}

const present = <K extends string>(key: K, value: string | null | undefined) =>
  value == null ? {} : ({ [key]: value } as Record<K, string>)

export const visibleStyle = ({ plus, profileStyle }: StyleFields) =>
  plus && profileStyle ? { plus, profileStyle } : {}

export function toPublicUser(id: string, profile: ProfileFields): PublicUser {
  return {
    _id: id,
    name: profile.name,
    username: profile.username,
    image: profile.image,
    ...present('country', profile.country),
    ...present('pronoun', profile.pronoun),
    ...present('goal', profile.goal),
    ...(isCubingMethod(profile.method) ? { method: profile.method } : {}),
    ...(profile.mainColors?.length ? { mainColors: profile.mainColors } : {}),
    ...present('wcaId', profile.wcaId),
    ...visibleStyle(profile)
  }
}
