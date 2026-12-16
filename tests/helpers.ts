import { randomUUID } from "node:crypto"
import { eq, sql } from "drizzle-orm"
import { db } from "@/db"
import { profiles } from "@/db/schema"
import type { Viewer } from "@/lib/auth/viewer"
import { setViewer } from "./viewer-state"

/** auth.users에 행만 넣는다(가입 트리거가 profiles를 만든다). 메타데이터는 가입 API로 임의 입력이 가능한 값이다. */
export async function insertAuthUser(metadata: Record<string, unknown> = {}): Promise<string> {
  const id = randomUUID()
  await db.execute(
    sql`insert into auth.users (id, email, raw_user_meta_data) values (${id}, ${`${id.slice(0, 8)}@example.com`}, ${JSON.stringify(metadata)}::jsonb)`,
  )
  return id
}

/** auth.users에 행을 넣으면 가입 트리거가 profiles를 만든다. 실제 가입 경로와 동일하게 검증된다. */
export async function createUser(options: { role?: "user" | "admin"; handle?: string } = {}): Promise<Viewer> {
  const id = await insertAuthUser()
  if (options.role || options.handle) {
    await db
      .update(profiles)
      .set({
        ...(options.role && { role: options.role }),
        ...(options.handle && { handle: `${options.handle}_${id.slice(0, 5)}` }),
      })
      .where(eq(profiles.id, id))
  }
  const [profile] = await db.select().from(profiles).where(eq(profiles.id, id))
  return {
    id,
    handle: profile!.handle,
    displayName: profile!.displayName,
    avatarUrl: profile!.avatarUrl,
    role: profile!.role,
  }
}

export const loginAs = setViewer

/** redirect()가 던지는 신호를 잡아 이동 경로를 돌려준다. 이동이 없으면 null. */
export async function captureRedirect(run: () => Promise<unknown>): Promise<string | null> {
  try {
    await run()
    return null
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") return (error as Error & { url: string }).url
    throw error
  }
}
