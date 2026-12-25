import type { Plus } from '@nexustimer/contracts'
import { fetchUser } from '@/entities/user/model/useUser'

interface WaitOptions {
  attempts?: number
  delay?: number
}

export async function waitForPlus(
  userId: string,
  { attempts = 30, delay = 2000 }: WaitOptions = {}
): Promise<Plus | null> {
  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, delay))
    try {
      const user = await fetchUser(`/api/v1/users/${userId}`)
      if (user?.plus) return user.plus
    } catch (error) {
      console.error(error)
    }
  }

  return null
}
