/**
 * 로그인 후 복귀 경로(next) 검증 — 오픈 리다이렉트 방지.
 * same-origin 루트 상대경로만 허용한다. "//evil.com", "/\evil.com" 같은 우회 형태는 거부하고 fallback을 반환한다.
 */
export function safeNextPath(next: string | null | undefined, fallback = "/"): string {
  if (!next) return fallback
  if (!next.startsWith("/")) return fallback
  if (next.startsWith("//") || next.startsWith("/\\")) return fallback
  return next
}
