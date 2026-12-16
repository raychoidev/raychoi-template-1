import { randomUUID } from "node:crypto"
import { eq } from "drizzle-orm"
import { db } from "@/db"
import { profiles } from "@/db/schema"
import type { Viewer } from "@/lib/auth/viewer"
import { setViewer } from "./viewer-state"

/** auth.users에 행을 넣으면 가입 트리거가 profiles를 만든다. 실제 가입 경로와 동일하게 검증된다. */
export async function createUser(options: { role?: "user" | "admin"; handle?: string } = {}): Promise<Viewer> {
  const id = randomUUID()
  const email = `${options.handle ?? "user"}-${id.slice(0, 8)}@example.com`
  await db.execute(`insert into auth.users (id, email) values ('${id}', '${email}')` as never)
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
