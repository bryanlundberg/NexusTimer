const KEY = 'nx-return-path'
const HOME = '/app'
const AUTH_PATHS = ['/sign-in', '/sign-up', '/forgot-password', '/reset-password']

const isReturnable = (path: string) => /^\/(?![/\\])/.test(path) && !AUTH_PATHS.includes(path.split(/[?#]/, 1)[0])

export function rememberReturnPath(path: string) {
  if (!isReturnable(path)) return
  try {
    sessionStorage.setItem(KEY, path)
  } catch (error) {
    console.error(error)
  }
}

export function readReturnPath(): string {
  try {
    const path = sessionStorage.getItem(KEY)
    return path && isReturnable(path) ? path : HOME
  } catch {
    return HOME
  }
}
