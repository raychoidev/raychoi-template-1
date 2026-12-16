import { describe, expect, it } from "vitest"
import { createReportSchema } from "./schema"

const id = "0b9f2f1e-7c1a-4e0b-9b52-1f6d7a4c8e11"

describe("createReportSchema", () => {
  it("글 또는 댓글 중 정확히 하나만 허용한다", () => {
    expect(createReportSchema.safeParse({ postId: id, reason: "spam" }).success).toBe(true)
    expect(createReportSchema.safeParse({ commentId: id, reason: "abuse" }).success).toBe(true)
    expect(createReportSchema.safeParse({ reason: "spam" }).success).toBe(false)
    expect(createReportSchema.safeParse({ postId: id, commentId: id, reason: "spam" }).success).toBe(false)
  })

  it("알 수 없는 사유와 긴 상세 내용을 거부한다", () => {
    expect(createReportSchema.safeParse({ postId: id, reason: "nope" }).success).toBe(false)
    expect(createReportSchema.safeParse({ postId: id, reason: "other", detail: "x".repeat(1001) }).success).toBe(false)
  })
})
