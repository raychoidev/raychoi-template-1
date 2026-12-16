import { z } from "zod"
import { COMMENT_LIMITS } from "./constants"

export const createCommentSchema = z.object({
  postId: z.uuid(),
  parentId: z.uuid().optional(),
  body: z
    .string()
    .trim()
    .min(1, "댓글을 입력해 주세요.")
    .max(COMMENT_LIMITS.body, `댓글은 ${COMMENT_LIMITS.body}자 이하로 입력해 주세요.`),
})

export const commentIdSchema = z.object({ id: z.uuid() })
