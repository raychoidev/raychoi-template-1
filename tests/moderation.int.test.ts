import { eq } from "drizzle-orm"
import { beforeAll, describe, expect, it } from "vitest"
import { db } from "@/db"
import { profiles } from "@/db/schema"
import { createComment } from "@/features/comments/actions"
import { listComments } from "@/features/comments/queries"
import { createPost } from "@/features/posts/actions"
import { updateProfile } from "@/features/profiles/actions"
import { createReport, setReportStatus } from "@/features/reports/actions"
import { listReports } from "@/features/reports/queries"
import type { Viewer } from "@/lib/auth/viewer"
import { captureRedirect, createUser, loginAs } from "./helpers"

describe.skipIf(!process.env.TEST_DATABASE_URL)("신고 · 관리자 · 프로필 (실제 DB)", () => {
  let author: Viewer
  let reporter: Viewer
  let admin: Viewer
  let postId: string
  let commentId: string

  beforeAll(async () => {
    ;[author, reporter, admin] = await Promise.all([
      createUser({ handle: "author" }),
      createUser({ handle: "reporter" }),
      createUser({ handle: "mod", role: "admin" }),
    ])
    loginAs(author)
    postId = (await captureRedirect(() => createPost({ title: "신고 대상", body: "본문" })))!.split("/").pop()!
    await createComment({ postId, body: "신고될 댓글" })
    commentId = (await listComments(postId))[0]!.id
  })

  it("글과 댓글을 신고할 수 있고, 같은 대상 중복 신고는 막는다", async () => {
    loginAs(reporter)
    expect((await createReport({ postId, reason: "spam" })).ok).toBe(true)
    expect((await createReport({ commentId, reason: "abuse", detail: "욕설" })).ok).toBe(true)
    expect(await createReport({ postId, reason: "spam" })).toEqual({ ok: false, error: "이미 신고한 대상입니다." })
  })

  it("신고 대상은 정확히 하나여야 하고, 없는 대상은 안내 메시지", async () => {
    loginAs(reporter)
    expect((await createReport({ reason: "spam" })).ok).toBe(false)
    expect(await createReport({ postId: "00000000-0000-4000-8000-000000000000", reason: "spam" })).toEqual({
      ok: false,
      error: "존재하지 않는 대상입니다.",
    })
  })

  it("관리자만 신고 상태를 바꿀 수 있다", async () => {
    loginAs(reporter)
    const [report] = await listReports()
    expect(await setReportStatus({ id: report!.id, status: "resolved" })).toEqual({
      ok: false,
      error: "권한이 없습니다.",
    })

    loginAs(admin)
    expect((await setReportStatus({ id: report!.id, status: "resolved" })).ok).toBe(true)
    expect((await listReports("resolved")).map((r) => r.id)).toContain(report!.id)
  })

  it("신고 목록은 대상 종류별로 링크를 만든다", async () => {
    const reports = await listReports()
    const post = reports.find((r) => r.target.kind === "post")
    const comment = reports.find((r) => r.target.kind === "comment")
    expect(post?.target.href).toBe(`/posts/${postId}`)
    expect(comment?.target).toMatchObject({ href: `/posts/${postId}`, label: "신고될 댓글" })
  })

  it("프로필: 핸들 변경은 소문자로 저장되고, 중복 핸들은 안내 메시지", async () => {
    loginAs(author)
    expect(await updateProfile({ handle: "New_Handle", displayName: "작성자", bio: "" })).toEqual({
      ok: true,
      data: { handle: "new_handle" },
    })
    const [row] = await db.select().from(profiles).where(eq(profiles.id, author.id))
    expect(row).toMatchObject({ handle: "new_handle", displayName: "작성자", bio: null })

    loginAs(reporter)
    expect(await updateProfile({ handle: "new_handle", displayName: "", bio: "" })).toEqual({
      ok: false,
      error: "이미 사용 중인 핸들입니다.",
    })
  })
})
