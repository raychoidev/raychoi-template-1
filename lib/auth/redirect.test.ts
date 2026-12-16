import { describe, expect, it } from "vitest"
import { safeNextPath } from "./redirect"

describe("safeNextPath", () => {
  it("허용: 같은 사이트의 루트 상대경로", () => {
    expect(safeNextPath("/posts/new")).toBe("/posts/new")
    expect(safeNextPath("/u/ray?page=2")).toBe("/u/ray?page=2")
  })

  it("거부: 외부 URL과 프로토콜 상대 URL(오픈 리다이렉트)", () => {
    expect(safeNextPath("https://evil.com")).toBe("/")
    expect(safeNextPath("//evil.com")).toBe("/")
    expect(safeNextPath("/\\evil.com")).toBe("/")
    expect(safeNextPath("javascript:alert(1)")).toBe("/")
  })

  it("빈 값/없음은 fallback", () => {
    expect(safeNextPath(null)).toBe("/")
    expect(safeNextPath(undefined, "/home")).toBe("/home")
    expect(safeNextPath("")).toBe("/")
  })
})
