import * as z from 'zod'
import { plusSchema } from './plus'
import { Layers, methodSchema } from './profile'
import { profileStyleSchema } from './profile-style'

export const publicUserSchema = z.object({
  _id: z.string(),
  name: z.string(),
  username: z.string(),
  image: z.string(),
  country: z.string().optional(),
  pronoun: z.string().optional(),
  goal: z.string().optional(),
  method: methodSchema.optional(),
  mainColors: z.array(z.enum(Layers)).optional(),
  wcaId: z.string().optional(),
  plus: plusSchema.optional(),
  profileStyle: profileStyleSchema.optional()
})

export type PublicUser = z.infer<typeof publicUserSchema>
