"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { comments } from "@/db/schema"
import { ActionError, assertOwnerOrAdmin, userAction } from "@/lib/action"
import { isForeignKeyViolation } from "@/lib/db-errors"
import { assertWithinRateLimit } from "@/lib/rate-limit"
import { COMMENT_RATE_LIMIT } from "./constants"
import { commentIdSchema, createCommentSchema } from "./schema"

export const createComment = userAction(createCommentSchema, async ({ input, user }) => {
  await assertWithinRateLimit({
    table: comments,
    ownerColumn: comments.authorId,
    createdAtColumn: comments.createdAt,
    ownerId: user.id,
    limit: COMMENT_RATE_LIMIT,
  })
  if (input.parentId) {
    const [parent] = await db
      .select({ postId: comments.postId, parentId: comments.parentId })
      .from(comments)
      .where(eq(comments.id, input.parentId))
      .limit(1)
    // 답글은 같은 글의 최상위 댓글에만 달 수 있다(깊이 1단계).
    if (!parent || parent.postId !== input.postId || parent.parentId !== null) {
      throw new ActionError("답글을 달 수 없는 댓글입니다.")
    }
  }

  try {
    await db
      .insert(comments)
      .values({ postId: input.postId, parentId: input.parentId, authorId: user.id, body: input.body })
  } catch (error) {
    if (isForeignKeyViolation(error)) throw new ActionError("존재하지 않는 글입니다.")
    throw error
  }
  revalidatePath(`/posts/${input.postId}`)
})

export const deleteComment = userAction(commentIdSchema, async ({ input, user }) => {
  const [comment] = await db
    .select({ authorId: comments.authorId, postId: comments.postId })
    .from(comments)
    .where(eq(comments.id, input.id))
    .limit(1)
  if (!comment) throw new ActionError("존재하지 않는 댓글입니다.")
  assertOwnerOrAdmin(user, comment.authorId)

  await db.delete(comments).where(eq(comments.id, input.id))
  revalidatePath(`/posts/${comment.postId}`)
})
