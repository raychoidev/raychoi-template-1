import { z } from "zod"
import { POST_LIMITS } from "./constants"

export const postFieldsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "제목을 입력해 주세요.")
    .max(POST_LIMITS.title, `제목은 ${POST_LIMITS.title}자 이하로 입력해 주세요.`),
  body: z
    .string()
    .trim()
    .min(1, "내용을 입력해 주세요.")
    .max(POST_LIMITS.body, `내용은 ${POST_LIMITS.body}자 이하로 입력해 주세요.`),
})

export const updatePostSchema = postFieldsSchema.extend({ id: z.uuid() })
export const postIdSchema = z.object({ id: z.uuid() })
