import { Hono } from 'hono'
import type { Env } from './config/env'
import { edgeGuard } from './http/edge-guard'
import { handleError, handleNotFound } from './http/errors'
import { requestId } from './http/request-id'
import { requestLogger } from './http/request-logger'
import { requireAdmin } from './http/require-admin'
import { optionalUser, requireUser, type SessionReader } from './http/require-user'
import type { AppEnv } from './http/types'
import { achievementsRoutes } from './modules/achievements/achievements.routes'
import type { AchievementsService } from './modules/achievements/achievements.service'
import { adminRoutes } from './modules/admin/admin.routes'
import type { AdminService } from './modules/admin/admin.service'
import { suggestionsRoutes } from './modules/algorithms/suggestions.routes'
import type { SuggestionsService } from './modules/algorithms/suggestions.service'
import { authRoutes, type AuthServices } from './modules/auth/auth.routes'
import { avatarsRoutes } from './modules/avatars/avatars.routes'
import type { AvatarsService } from './modules/avatars/avatars.service'
import { sceneAvatarRoutes } from './modules/avatars/scene-avatars.routes'
import type { SceneAvatarsService } from './modules/avatars/scene-avatars.service'
import { backupsRoutes } from './modules/backups/backups.routes'
import type { BackupsService } from './modules/backups/backups.service'
import { chatsRoutes } from './modules/chats/chats.routes'
import type { ChatsService } from './modules/chats/chats.service'
import { eventsRoutes } from './modules/events/events.routes'
import type { EventsService } from './modules/events/events.service'
import { feedbackRoutes } from './modules/feedback/feedback.routes'
import type { FeedbackService } from './modules/feedback/feedback.service'
import { friendsLeaderboardRoutes } from './modules/friends-leaderboards/friends-leaderboards.routes'
import type { FriendsLeaderboardService } from './modules/friends-leaderboards/friends-leaderboards.service'
import { healthRoutes, type HealthChecks } from './modules/health/health.routes'
import { profilesRoutes } from './modules/profiles/profiles.routes'
import type { ProfilesService } from './modules/profiles/profiles.service'
import type { ProductsService } from './modules/products/products.service'
import { polarRoutes } from './modules/purchases/polar.routes'
import type { PurchasesService } from './modules/purchases/purchases.service'
import { presenceRoutes } from './modules/realtime/presence.routes'
import type { PresenceStore } from './modules/realtime/presence.store'
import { realtimeRoutes } from './modules/realtime/realtime.routes'
import { lobbyRoutes } from './modules/rooms/lobby.routes'
import type { RoomLobby } from './modules/rooms/lobby.store'
import { scramblesRoutes } from './modules/rooms/scrambles.routes'
import type { ScrambleGenerator } from './modules/rooms/scrambles.service'
import { searchRoutes } from './modules/search/search.routes'
import type { SearchService } from './modules/search/search.service'
import { sharedSolvesRoutes } from './modules/shared-solves/shared-solves.routes'
import type { SharedSolvesService } from './modules/shared-solves/shared-solves.service'
import type { BlocksService } from './modules/social/blocks.service'
import type { FriendsService } from './modules/social/friends.service'
import { blocksRoutes, friendsRoutes } from './modules/social/social.routes'
import { leaderboardsRoutes } from './modules/solves/leaderboards.routes'
import type { LeaderboardsService } from './modules/solves/leaderboards.service'
import { solvesRoutes } from './modules/solves/solves.routes'
import type { SolvesService } from './modules/solves/solves.service'
import { trainerRoutes } from './modules/trainer/trainer.routes'
import { wcaRoutes } from './modules/wca/wca.routes'
import type { WcaService } from './modules/wca/wca.service'
import type { TrainerService } from './modules/trainer/trainer.service'
import { usernamesRoutes } from './modules/usernames/usernames.routes'
import type { UsernamesService } from './modules/usernames/usernames.service'
import { type PrivacyService, privacyRoutes } from './modules/users/privacy.routes'
import { type ProfileStyleService, profileStyleRoutes } from './modules/users/profile-style.routes'

export type AppDeps = {
  env: Env
  checks: HealthChecks
  sessions: SessionReader
  auth: AuthServices
  leaderboards: LeaderboardsService
  friendsLeaderboard: FriendsLeaderboardService
  search: SearchService
  trainer: TrainerService
  sharedSolves: SharedSolvesService
  profiles: ProfilesService
  friends: FriendsService
  blocks: BlocksService
  privacy: PrivacyService
  profileStyle: ProfileStyleService
  purchases: PurchasesService
  presence: PresenceStore
  chats: ChatsService
  backups: BackupsService
  avatars: AvatarsService
  sceneAvatars: SceneAvatarsService
  usernames: UsernamesService
  feedback: FeedbackService
  events: EventsService
  suggestions: SuggestionsService
  roomLobby: RoomLobby
  scrambles: ScrambleGenerator
  wca: WcaService
  solves: SolvesService
  admin: AdminService
  achievements: Pick<AchievementsService, 'rarity'>
  products: ProductsService
}

const PUBLIC_PATHS = ['/api/health', '/api/internal/scrambles']

export function createApp(deps: AppDeps) {
  const { env, sessions } = deps
  const app = new Hono<AppEnv>().basePath('/api')
  const signedIn = requireUser(sessions)
  const viewer = optionalUser(sessions)

  app.use(requestId())
  app.use(requestLogger())
  app.use(edgeGuard(env.EDGE_SECRET, PUBLIC_PATHS))

  app.route('/health', healthRoutes(deps.checks))
  app.route('/', authRoutes(deps.auth))
  app.route('/v1/realtime', realtimeRoutes({ url: env.REALTIME_URL, secret: env.REALTIME_SECRET }, signedIn))
  app.route('/v1/leaderboards/friends', friendsLeaderboardRoutes(deps.friendsLeaderboard, signedIn))
  app.route('/v1/leaderboards', leaderboardsRoutes(deps.leaderboards))
  app.route('/v1/solves', solvesRoutes(deps.solves, signedIn))
  app.route('/v1/achievements', achievementsRoutes(deps.achievements))
  app.route('/v1/admin', adminRoutes({ admin: deps.admin, products: deps.products }, requireAdmin(env.ADMIN_TOKEN)))
  app.route('/v1/search', searchRoutes(deps.search))
  app.route('/v1/trainer', trainerRoutes(deps.trainer, signedIn))
  app.route('/v1/shared-solves', sharedSolvesRoutes(deps.sharedSolves, signedIn, viewer))
  app.route('/v1/users', avatarsRoutes(deps.avatars, signedIn))
  app.route('/v1/users', sceneAvatarRoutes(deps.sceneAvatars, signedIn))
  app.route('/v1/users', usernamesRoutes(deps.usernames, signedIn))
  app.route('/v1/users/profile-style', profileStyleRoutes(deps.profileStyle, signedIn))
  app.route('/v1/users', profilesRoutes(deps.profiles, signedIn, viewer))
  app.route('/v1/friends', friendsRoutes(deps.friends, signedIn))
  app.route('/v1/blocks', blocksRoutes(deps.blocks, signedIn))
  app.route('/v1/privacy', privacyRoutes(deps.privacy, signedIn))
  app.route(
    '/v1/polar',
    polarRoutes({ secret: env.POLAR_WEBHOOK_SECRET, productId: env.POLAR_PRODUCT_ID }, deps.purchases)
  )
  app.route('/v1/presence', presenceRoutes(deps.presence, signedIn))
  app.route('/v1/chats', chatsRoutes(deps.chats, signedIn))
  app.route('/v1/backups', backupsRoutes(deps.backups, signedIn))
  app.route('/v1/feedback', feedbackRoutes(deps.feedback, signedIn))
  app.route('/v1/events', eventsRoutes(deps.events, signedIn))
  app.route('/v1/algorithms/suggestions', suggestionsRoutes(deps.suggestions))
  app.route('/v1/rooms', lobbyRoutes(deps.roomLobby))
  app.route('/internal', scramblesRoutes(env.REALTIME_SECRET, deps.scrambles))
  app.route('/v1/wca', wcaRoutes(deps.wca, { secureCookies: env.NODE_ENV === 'production' }, signedIn, viewer))

  app.notFound(handleNotFound)
  app.onError(handleError)
  return app
}
