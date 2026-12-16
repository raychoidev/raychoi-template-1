import { NextResponse } from "next/server"
import { safeNextPath } from "@/lib/auth/redirect"
import { createClient } from "@/lib/supabase/server"

/** OAuth / 이메일 인증 링크가 돌아오는 곳. code를 세션으로 교환한 뒤 원래 가려던 경로로 보낸다. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const next = safeNextPath(searchParams.get("next"))

  // 프록시/코드스페이스 뒤에서는 실제 외부 호스트가 x-forwarded-host에 담긴다.
  const forwardedHost = request.headers.get("x-forwarded-host")
  const base = forwardedHost ? `${request.headers.get("x-forwarded-proto") ?? "https"}://${forwardedHost}` : origin

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(`${base}${next}`)
  }
  return NextResponse.redirect(`${base}/login?error=callback`)
}
