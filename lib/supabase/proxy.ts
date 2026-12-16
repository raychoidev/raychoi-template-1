import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { getSupabaseConfig } from "./config"

/** 로그인해야 접근할 수 있는 경로 접두사. 새 보호 경로를 만들면 여기에 추가한다. (페이지에서도 requireUser로 한 번 더 검증한다) */
const PROTECTED_PREFIXES = ["/posts/new", "/settings", "/admin"]
const AUTH_PAGES = ["/login", "/signup"]

const matches = (pathname: string, prefixes: string[]) =>
  prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`))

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
  const { pathname } = request.nextUrl

  if (!isLoggedIn && matches(pathname, PROTECTED_PREFIXES)) {
    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = "/login"
    loginUrl.search = `?next=${encodeURIComponent(pathname)}`
    return NextResponse.redirect(loginUrl)
  }
  if (isLoggedIn && matches(pathname, AUTH_PAGES)) {
    const homeUrl = request.nextUrl.clone()
    homeUrl.pathname = "/"
    homeUrl.search = ""
    return NextResponse.redirect(homeUrl)
  }

  return response
}
