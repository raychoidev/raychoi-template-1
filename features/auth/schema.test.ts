import { describe, expect, it } from "vitest"
import { signupSchema } from "./schema"

describe("signupSchema", () => {
  const valid = { email: "a@example.com", password: "password123", confirmPassword: "password123" }

  it("올바른 입력", () => expect(signupSchema.safeParse(valid).success).toBe(true))

  it("비밀번호 불일치는 confirmPassword 필드 에러", () => {
    const result = signupSchema.safeParse({ ...valid, confirmPassword: "different1" })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error.issues[0]?.path).toEqual(["confirmPassword"])
  })

  it("짧은 비밀번호와 잘못된 이메일을 거부한다", () => {
    expect(signupSchema.safeParse({ ...valid, password: "short", confirmPassword: "short" }).success).toBe(false)
    expect(signupSchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false)
  })
})
