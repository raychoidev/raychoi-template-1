"use server"

import { and, count, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { db } from "@/db"
import { postLikes, posts } from "@/db/schema"
import { ActionError, assertOwnerOrAdmin, userAction } from "@/lib/action"
import { assertWithinRateLimit } from "@/lib/rate-limit"
import { isForeignKeyViolation } from "@/lib/db-errors"
import { POST_RATE_LIMIT } from "./constants"
import { postFieldsSchema, postIdSchema, updatePostSchema } from "./schema"

async function findPostOrThrow(id: string) {
  const [post] = await db
    .select({ id: posts.id, authorId: posts.authorId })
    .from(posts)
    .where(eq(posts.id, id))
    .limit(1)
  if (!post) throw new ActionError("존재하지 않는 글입니다.")
  return post
}

export const createPost = userAction(postFieldsSchema, async ({ input, user }) => {
  await assertWithinRateLimit({
    table: posts,
    ownerColumn: posts.authorId,
    createdAtColumn: posts.createdAt,
    ownerId: user.id,
    limit: POST_RATE_LIMIT,
  })
  const [created] = await db
    .insert(posts)
    .values({ authorId: user.id, ...input })
    .returning({ id: posts.id })
  revalidatePath("/")
  redirect(`/posts/${created!.id}`)
})

/** 수정은 작성자 본인만 가능하다. (관리자는 삭제로만 개입한다 — 남의 글을 고쳐 쓰지 않는다) */
export const updatePost = userAction(updatePostSchema, async ({ input: { id, ...fields }, user }) => {
  if ((await findPostOrThrow(id)).authorId !== user.id) throw new ActionError("권한이 없습니다.")
  await db.update(posts).set(fields).where(eq(posts.id, id))
  revalidatePath("/")
  redirect(`/posts/${id}`)
})

export const deletePost = userAction(postIdSchema, async ({ input, user }) => {
  assertOwnerOrAdmin(user, (await findPostOrThrow(input.id)).authorId)
  await db.delete(posts).where(eq(posts.id, input.id))
  revalidatePath("/")
  redirect("/")
})

/** 좋아요 토글. 이미 눌렀으면 취소, 아니면 추가한다. 동시 요청에도 안전하다(복합 PK + on conflict). */
export const toggleLike = userAction(postIdSchema, async ({ input, user }) => {
  const removed = await db
    .delete(postLikes)
    .where(and(eq(postLikes.postId, input.id), eq(postLikes.profileId, user.id)))
    .returning({ postId: postLikes.postId })

  const liked = removed.length === 0
  if (liked) {
    try {
      await db.insert(postLikes).values({ postId: input.id, profileId: user.id }).onConflictDoNothing()
    } catch (error) {
      if (isForeignKeyViolation(error)) throw new ActionError("존재하지 않는 글입니다.")
      throw error
    }
  }

  const [{ value: likeCount } = { value: 0 }] = await db
    .select({ value: count() })
    .from(postLikes)
    .where(eq(postLikes.postId, input.id))

  revalidatePath(`/posts/${input.id}`)
  return { liked, likeCount }
})
