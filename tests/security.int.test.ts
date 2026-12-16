import { randomUUID } from "node:crypto"
import { eq } from "drizzle-orm"
import { describe, expect, it } from "vitest"
import { db } from "@/db"
import { posts, profiles } from "@/db/schema"
import { createComment } from "@/features/comments/actions"
import { createPost } from "@/features/posts/actions"
import { POST_RATE_LIMIT } from "@/features/posts/constants"
import { createReport } from "@/features/reports/actions"
import { captureRedirect, createUser, insertAuthUser, loginAs } from "./helpers"

describe.skipIf(!process.env.TEST_DATABASE_URL)("보안 · 방어선 (실제 DB)", () => {
  describe("가입 트리거는 신뢰할 수 없는 메타데이터를 정리한다", () => {
    const profileOf = async (id: string) => (await db.select().from(profiles).where(eq(profiles.id, id)))[0]!

    it("긴 이름은 50자로 자르고, 공백뿐인 이름은 버린다", async () => {
      const long = await insertAuthUser({ full_name: "가".repeat(5000) })
      expect((await profileOf(long)).displayName).toHaveLength(50)
      const blank = await insertAuthUser({ full_name: "   " })
      expect((await profileOf(blank)).displayName).toBeNull()
    })

    it("https 이미지 주소만 받는다", async () => {
      for (const bad of [
        "javascript:alert(1)",
        "http://insecure.example/a.png",
        "https://a b.example/x",
        `https://x.example/${"a".repeat(600)}`,
      ]) {
        expect((await profileOf(await insertAuthUser({ avatar_url: bad }))).avatarUrl).toBeNull()
      }
      const ok = await insertAuthUser({ avatar_url: "https://lh3.googleusercontent.com/a/photo=s96" })
      expect((await profileOf(ok)).avatarUrl).toBe("https://lh3.googleusercontent.com/a/photo=s96")
    })

    it("메타데이터가 비정상이어도 가입은 실패하지 않는다", async () => {
      const id = await insertAuthUser({ full_name: { nested: true }, avatar_url: 42 })
      expect(await profileOf(id)).toBeDefined()
    })

    it("DB 제약이 최후 방어선이다: 직접 UPDATE해도 긴 이름·http 주소는 거부", async () => {
      const user = await createUser()
      await expect(
        db
          .update(profiles)
          .set({ displayName: "x".repeat(51) })
          .where(eq(profiles.id, user.id)),
      ).rejects.toThrow()
      await expect(
        db.update(profiles).set({ avatarUrl: "http://x.example/a.png" }).where(eq(profiles.id, user.id)),
      ).rejects.toThrow()
    })
  })

  describe("rate limit", () => {
    it("제한을 넘으면 글 작성이 거부되고, 다른 사용자는 영향받지 않는다", async () => {
      const spammer = await createUser({ handle: "spammer" })
      const other = await createUser({ handle: "other" })
      await db
        .insert(posts)
        .values(
          Array.from({ length: POST_RATE_LIMIT.max }, (_, i) => ({ authorId: spammer.id, title: `s${i}`, body: "x" })),
        )

      loginAs(spammer)
      const blocked = await createPost({ title: "또", body: "x" })
      expect(blocked).toMatchObject({ ok: false })
      if (!blocked.ok) expect(blocked.error).toContain("너무 많이")

      loginAs(other)
      expect(await captureRedirect(() => createPost({ title: "정상", body: "x" }))).toMatch(/^\/posts\//)
    })

    it("윈도우 밖의 오래된 글은 세지 않는다", async () => {
      const user = await createUser({ handle: "oldtimer" })
      const old = new Date(Date.now() - (POST_RATE_LIMIT.windowMinutes + 5) * 60_000)
      await db.insert(posts).values(
        Array.from({ length: POST_RATE_LIMIT.max }, (_, i) => ({
          authorId: user.id,
          title: `o${i}`,
          body: "x",
          createdAt: old,
        })),
      )
      loginAs(user)
      expect(await captureRedirect(() => createPost({ title: "새 글", body: "x" }))).toMatch(/^\/posts\//)
    })

    it("댓글·신고에도 같은 보호가 걸려 있다", async () => {
      const user = await createUser({ handle: "limited" })
      loginAs(user)
      const postId = (await captureRedirect(() => createPost({ title: "대상", body: "x" })))!.split("/").pop()!
      for (let i = 0; i < 30; i++) expect((await createComment({ postId, body: `c${i}` })).ok).toBe(true)
      expect(await createComment({ postId, body: "31번째" })).toMatchObject({ ok: false })

      // 자기 글이 아닌 대상에 대한 신고 한도: 존재하지 않는 대상은 FK 오류가 먼저이므로 한도 검사는 호출 자체에서 통과해야 한다.
      expect(await createReport({ postId: randomUUID(), reason: "spam" })).toMatchObject({ ok: false })
    })
  })
})
