const PRERENDERED_PAGES = new Set(['/algorithms', '/leaderboards', '/free-play'])

const ALGORITHM_PAGE = /^\/algorithms\/[^/]+$/

export function isPrerenderedRoute(pathname: string): boolean {
  return PRERENDERED_PAGES.has(pathname) || ALGORITHM_PAGE.test(pathname)
}
