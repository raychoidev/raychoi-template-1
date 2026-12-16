import "server-only"
import { eq } from "drizzle-orm"
import { cache } from "react"
import { db } from "@/db"
import { profiles } from "@/db/schema"
import type { Viewer } from "./viewer"
import { createClient } from "@/lib/supabase/server"

/**
 * 현재 요청의 로그인 사용자(없으면 null). 요청당 한 번만 계산된다(React cache).
 * - 신원은 getClaims()로 JWT 서명을 검증해 얻는다. (쿠키의 getSession() 값은 신뢰하지 않는다)
 * - 토큰 폐기(로그아웃/차단)는 JWT 만료(기본 1시간)까지 반영이 늦을 수 있다. 즉시 반영이 필요한 기능은 supabase.auth.getUser()를 쓴다.
 */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims?.sub
  if (!userId) return null

  const [profile] = await db
    .select({
      id: profiles.id,
      handle: profiles.handle,
      displayName: profiles.displayName,
      avatarUrl: profiles.avatarUrl,
      role: profiles.role,
    })
    .from(profiles)
    .where(eq(profiles.id, userId))
    .limit(1)

  // 로그인은 되어 있지만 프로필이 없는 경우(트리거 미적용 등)는 비로그인으로 취급한다.
  return profile ?? null
})
