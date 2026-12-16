import { z } from "zod"
import { HANDLE_REGEX } from "./constants"

export const updateProfileSchema = z.object({
  handle: z.string().trim().toLowerCase().regex(HANDLE_REGEX, "소문자·숫자·밑줄 3~20자로 입력해 주세요."),
  displayName: z
    .string()
    .trim()
    .max(50, "이름은 50자 이하로 입력해 주세요.")
    .transform((v) => v || null),
  bio: z
    .string()
    .trim()
    .max(300, "소개는 300자 이하로 입력해 주세요.")
    .transform((v) => v || null),
})
