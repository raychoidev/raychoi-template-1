import { beforeAll, describe, expect, it } from "vitest"
import { db } from "@/db"
import { posts } from "@/db/schema"
import { createComment } from "@/features/comments/actions"
import { listComments } from "@/features/comments/queries"
import { createPost, deletePost, toggleLike, updatePost } from "@/features/posts/actions"
import { getPost, listPosts } from "@/features/posts/queries"
import type { Viewer } from "@/lib/auth/viewer"
import { captureRedirect, createUser, loginAs } from "./helpers"

describe.skipIf(!process.env.TEST_DATABASE_URL)("게시글 · 댓글 · 좋아요 (실제 DB)", () => {
  let alice: Viewer
  let bob: Viewer
  let admin: Viewer
  let postId: string

  beforeAll(async () => {
    ;[alice, bob, admin] = await Promise.all([
      createUser({ handle: "alice" }),
      createUser({ handle: "bob" }),
      createUser({ handle: "admin", role: "admin" }),
    ])
  })

  it("가입 트리거가 유효한 handle을 가진 프로필을 만든다", () => {
    expect(alice.handle).toMatch(/^[a-z0-9_]{3,20}$/)
    expect(admin.role).toBe("admin")
  })

  it("비로그인은 글을 쓸 수 없다", async () => {
    loginAs(null)
    expect(await createPost({ title: "t", body: "b" })).toEqual({ ok: false, error: "로그인이 필요합니다." })
  })

  it("잘못된 입력은 필드 에러로 돌려준다", async () => {
    loginAs(alice)
    const result = await createPost({ title: "  ", body: "b" })
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.fieldErrors?.title).toBeDefined()
  })

  it("글을 쓰면 상세 페이지로 redirect하고, 작성자 시점으로 조회된다", async () => {
    loginAs(alice)
    const url = await captureRedirect(() => createPost({ title: "첫 글", body: "안녕하세요" }))
    expect(url).toMatch(/^\/posts\/[0-9a-f-]{36}$/)
    postId = url!.split("/").pop()!

    const post = await getPost(postId, alice.id)
    expect(post).toMatchObject({
      title: "첫 글",
      body: "안녕하세요",
      likeCount: 0,
      commentCount: 0,
      viewerLiked: false,
    })
    expect(post?.author.id).toBe(alice.id)
  })

  it("존재하지 않는 id는 null", async () => {
    expect(await getPost("00000000-0000-4000-8000-000000000000", null)).toBeNull()
  })

  it("관리자도 남의 글을 수정할 수는 없다(삭제만 가능)", async () => {
    loginAs(admin)
    expect(await updatePost({ id: postId, title: "관리자 수정", body: "x" })).toEqual({
      ok: false,
      error: "권한이 없습니다.",
    })
  })

  it("남의 글은 수정·삭제할 수 없다", async () => {
    loginAs(bob)
    expect(await updatePost({ id: postId, title: "해킹", body: "x" })).toEqual({ ok: false, error: "권한이 없습니다." })
    expect(await deletePost({ id: postId })).toEqual({ ok: false, error: "권한이 없습니다." })

    loginAs(alice)
    expect(await captureRedirect(() => updatePost({ id: postId, title: "수정됨", body: "본문" }))).toBe(
      `/posts/${postId}`,
    )
    expect((await getPost(postId, null))?.title).toBe("수정됨")
  })

  it("좋아요는 토글되고 집계·viewerLiked에 반영된다", async () => {
    loginAs(bob)
    expect(await toggleLike({ id: postId })).toEqual({ ok: true, data: { liked: true, likeCount: 1 } })
    expect((await getPost(postId, bob.id))?.viewerLiked).toBe(true)
    expect((await getPost(postId, alice.id))?.viewerLiked).toBe(false)

    expect(await toggleLike({ id: postId })).toEqual({ ok: true, data: { liked: false, likeCount: 0 } })
  })

  it("존재하지 않는 글에 좋아요하면 일반 에러가 아닌 안내 메시지", async () => {
    loginAs(bob)
    expect(await toggleLike({ id: "00000000-0000-4000-8000-000000000000" })).toEqual({
      ok: false,
      error: "존재하지 않는 글입니다.",
    })
  })

  it("댓글과 답글(1단계)을 달 수 있고 트리·집계로 조회된다", async () => {
    loginAs(bob)
    expect((await createComment({ postId, body: "댓글" })).ok).toBe(true)
    const [parent] = await listComments(postId)
    expect(parent?.body).toBe("댓글")

    loginAs(alice)
    expect((await createComment({ postId, parentId: parent!.id, body: "답글" })).ok).toBe(true)
    const tree = await listComments(postId)
    expect(tree).toHaveLength(1)
    expect(tree[0]!.replies.map((r) => r.body)).toEqual(["답글"])
    expect((await getPost(postId, null))?.commentCount).toBe(2)

    // 답글에 다시 답글(깊이 2)은 거부된다.
    const reply = tree[0]!.replies[0]!
    expect(await createComment({ postId, parentId: reply.id, body: "깊은 답글" })).toEqual({
      ok: false,
      error: "답글을 달 수 없는 댓글입니다.",
    })
  })

  it("목록은 최신순 + 페이지네이션 + 작성자 필터", async () => {
    // 액션은 rate limit이 있으므로, 대량 데이터는 DB에 직접 넣는다.
    await db.insert(posts).values(
      Array.from({ length: 21 }, (_, i) => ({
        authorId: bob.id,
        title: `bob ${i + 1}`,
        body: "x",
        createdAt: new Date(Date.now() + i * 1000),
      })),
    )

    const first = await listPosts({ page: 1, viewerId: null, authorId: bob.id })
    expect(first.items).toHaveLength(20)
    expect(first.hasNext).toBe(true)
    expect(first.items[0]!.title).toBe("bob 21")

    const second = await listPosts({ page: 2, viewerId: null, authorId: bob.id })
    expect(second.items.map((p) => p.title)).toEqual(["bob 1"])
    expect(second.hasNext).toBe(false)
  })

  it("관리자는 남의 글을 삭제할 수 있고, 댓글도 cascade로 사라진다", async () => {
    loginAs(admin)
    expect(await captureRedirect(() => deletePost({ id: postId }))).toBe("/")
    expect(await getPost(postId, null)).toBeNull()
    expect(await listComments(postId)).toEqual([])
  })
})
