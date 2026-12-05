import { ADMIN_TOKEN_HEADER, type RarityUser, type RarityUsersPage } from '@nexustimer/contracts'
import type { UserProfile } from '@/entities/user/model/user'
import { resolveBadges } from '@/entities/achievement/model/resolve-badges'
import { RarityAccumulator, type AchievementRarityStats } from '@/entities/achievement/model/rarity'
import { filterCubes } from '@/entities/cube/lib/filterCubes'
import { normalizeOldData, preventDuplicateDeleteStatus } from '@/features/manage-backup/lib/importDataFromFile'
import type { Cube } from '@/entities/cube/model/types'

const PROGRESS_EVERY = 50

/* How many backups are downloaded at once. */
const CONCURRENCY = 6

const PAGE_SIZE = 200

interface AdminApi {
  baseUrl: string
  token: string
}

function adminApi(): AdminApi {
  const baseUrl = process.env.INGESTION_BASE_URL
  const token = process.env.ADMIN_TOKEN
  if (!baseUrl || !token) throw new Error('INGESTION_BASE_URL and ADMIN_TOKEN are required')

  return { baseUrl: `${baseUrl.replace(/\/$/, '')}/api/v1/admin`, token }
}

async function adminFetch(api: AdminApi, path: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(`${api.baseUrl}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', [ADMIN_TOKEN_HEADER]: api.token, ...init.headers }
  })

  if (!response.ok) throw new Error(`${path} failed: HTTP ${response.status} ${await response.text()}`)
  return response
}

async function* userPages(api: AdminApi): AsyncGenerator<RarityUsersPage> {
  let after: string | null = null
  do {
    const query = new URLSearchParams({ limit: String(PAGE_SIZE), ...(after && { after }) })
    const page = (await (await adminFetch(api, `/rarity/users?${query}`)).json()) as RarityUsersPage
    yield page
    after = page.nextCursor
  } while (after)
}

/**
 * Rebuilds the exact cube list the profile page works with. Any divergence here
 * shows up as rarity that disagrees with the badges on screen.
 */
async function loadCubes(url: string): Promise<Cube[]> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`HTTP ${response.status}`)

  const json = await response.json()
  return filterCubes(preventDuplicateDeleteStatus(normalizeOldData(json)))
}

/** Every badge id a user currently holds, tiers included. */
function heldBadgeIds(user: UserProfile, cubes: Cube[]): string[] {
  return resolveBadges({ user, cubes })
    .families.flatMap((family) => family.tiers)
    .filter((tier) => tier.unlocked)
    .map((tier) => tier.id)
}

async function main() {
  const startedAt = Date.now()
  const api = adminApi()

  const accumulator = new RarityAccumulator()
  let registeredUsers = 0

  const countUser = async ({ id, createdAt, backupUrl, granted }: RarityUser): Promise<void> => {
    const user = { _id: id, createdAt: new Date(createdAt), grantedAchievements: granted } as UserProfile

    try {
      // No backup is not the same as no badges: account age and granted keys
      // still unlock things, so an empty cube list goes through the same rules.
      const cubes = backupUrl ? await loadCubes(backupUrl) : []
      accumulator.countUser([...granted, ...heldBadgeIds(user, cubes)])
    } catch (error) {
      // A broken or unreachable backup must not take the run down with it.
      accumulator.countFailure(granted)
      console.warn(`  skipped ${id}: ${error instanceof Error ? error.message : error}`)
    }
  }

  let logged = 0
  for await (const page of userPages(api)) {
    // Exact, not estimated: this number is the denominator.
    if (registeredUsers === 0) registeredUsers = page.registeredUsers

    for (let start = 0; start < page.users.length; start += CONCURRENCY) {
      await Promise.all(page.users.slice(start, start + CONCURRENCY).map(countUser))

      if (accumulator.scannedCount - logged >= PROGRESS_EVERY) {
        logged = accumulator.scannedCount
        console.log(`  ${logged} users scanned...`)
      }
    }
  }

  const stats: AchievementRarityStats = accumulator.finalize({ registeredUsers })
  await adminFetch(api, '/rarity', { method: 'POST', body: JSON.stringify(stats) })

  const seconds = ((Date.now() - startedAt) / 1000).toFixed(1)
  console.log(
    [
      '',
      `Done in ${seconds}s.`,
      `  scanned:    ${stats.scannedUsers}`,
      `  registered: ${stats.registeredUsers}`,
      `  failed:     ${stats.failedUsers}`,
      ''
    ].join('\n')
  )

  const ranked = Object.entries(stats.badges)
    .filter(([, entry]) => entry.holders > 0)
    .sort((a, b) => a[1].pct - b[1].pct)
    .slice(0, 10)

  if (ranked.length > 0) {
    console.log('Rarest badges anyone actually holds:')
    for (const [id, entry] of ranked) console.log(`  ${entry.pct.toFixed(2).padStart(6)}%  ${id}`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
