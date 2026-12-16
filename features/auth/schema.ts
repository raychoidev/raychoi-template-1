import { z } from "zod"

const email = z.email("올바른 이메일을 입력해 주세요.").max(254)
const password = z.string().min(8, "비밀번호는 8자 이상이어야 합니다.").max(72, "비밀번호는 72자 이하여야 합니다.")
const next = z.string().max(500).optional()

export const loginSchema = z.object({ email, password: z.string().min(1, "비밀번호를 입력해 주세요.").max(72), next })

export const signupSchema = z
  .object({ email, password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "비밀번호가 일치하지 않습니다.",
  })

export const forgotPasswordSchema = z.object({ email })

export const resetPasswordSchema = z
  .object({ password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "비밀번호가 일치하지 않습니다.",
  })

export const oauthSchema = z.object({ next })
export const emptySchema = z.object({})
