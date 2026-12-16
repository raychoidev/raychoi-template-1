import { describe, expect, it } from "vitest"
import { POST_LIMITS } from "./constants"
import { postFieldsSchema } from "./schema"

describe("postFieldsSchema", () => {
  it("앞뒤 공백을 제거한다", () => {
    expect(postFieldsSchema.parse({ title: "  제목  ", body: " 내용 " })).toEqual({ title: "제목", body: "내용" })
  })

  it("공백뿐인 값은 비어 있는 것으로 본다", () => {
    expect(postFieldsSchema.safeParse({ title: "   ", body: "내용" }).success).toBe(false)
    expect(postFieldsSchema.safeParse({ title: "제목", body: "   " }).success).toBe(false)
  })

  it("길이 제한은 DB check 제약과 같다", () => {
    expect(postFieldsSchema.safeParse({ title: "a".repeat(POST_LIMITS.title), body: "b" }).success).toBe(true)
    expect(postFieldsSchema.safeParse({ title: "a".repeat(POST_LIMITS.title + 1), body: "b" }).success).toBe(false)
    expect(postFieldsSchema.safeParse({ title: "a", body: "b".repeat(POST_LIMITS.body + 1) }).success).toBe(false)
  })
})
