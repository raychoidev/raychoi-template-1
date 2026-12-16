/* 경로 가드 규칙 — 순수 모듈(테스트 가능). proxy가 이 규칙으로 리다이렉트한다. */

/** 로그인해야 접근할 수 있는 경로 접두사. 새 보호 경로를 만들면 여기에 추가한다. (페이지에서도 requireViewerForPage로 한 번 더 검증한다) */
export const PROTECTED_PREFIXES = ["/posts/new", "/settings", "/admin", "/reset-password"]

/** 로그인한 사용자가 볼 필요가 없는 경로. */
export const GUEST_ONLY_PREFIXES = ["/login", "/signup", "/forgot-password"]

export function matchesPrefix(pathname: string, prefixes: readonly string[]): boolean {
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
}

/** `/posts/123/edit`처럼 동적 경로의 편집 화면도 보호한다. */
export function isProtectedPath(pathname: string): boolean {
  return matchesPrefix(pathname, PROTECTED_PREFIXES) || /^\/posts\/[^/]+\/edit$/.test(pathname)
}

export function isGuestOnlyPath(pathname: string): boolean {
  return matchesPrefix(pathname, GUEST_ONLY_PREFIXES)
}
