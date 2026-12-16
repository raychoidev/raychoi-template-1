import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { getSupabaseConfig } from "./config"
import { isGuestOnlyPath, isProtectedPath } from "./route-guards"

/** 세션 쿠키를 갱신하고 경로 가드를 적용한다. proxy.ts에서 호출. */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })
  const { url, key } = getSupabaseConfig()

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })

  // getClaims: JWT를 로컬에서 검증한다(비대칭 키 사용 시 네트워크 왕복 없음). 만료 임박 시 토큰도 갱신한다.
  const { data } = await supabase.auth.getClaims()
  const isLoggedIn = Boolean(data?.claims?.sub)
  const { pathname, search } = request.nextUrl

  // 리다이렉트 응답에도 갱신된 세션 쿠키를 실어야 한다. 빠뜨리면 토큰 갱신이 유실되어 곧 로그아웃된다.
  const redirectTo = (pathname: string, search = "") => {
    const url = request.nextUrl.clone()
    url.pathname = pathname
    url.search = search
    const redirect = NextResponse.redirect(url)
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie))
    return redirect
  }

  if (!isLoggedIn && isProtectedPath(pathname)) {
    return redirectTo("/login", `?next=${encodeURIComponent(pathname + search)}`)
  }
  if (isLoggedIn && isGuestOnlyPath(pathname)) {
    return redirectTo("/")
  }

  return response
}
