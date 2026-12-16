import { describe, expect, it } from "vitest"
import { isGuestOnlyPath, isProtectedPath } from "./route-guards"

describe("isProtectedPath", () => {
  it("보호 경로와 그 하위 경로", () => {
    for (const path of ["/posts/new", "/settings", "/settings/profile", "/admin/reports", "/reset-password"]) {
      expect(isProtectedPath(path)).toBe(true)
    }
  })

  it("글 수정 화면은 동적 경로여도 보호된다", () => {
    expect(isProtectedPath("/posts/0b9f2f1e-7c1a-4e0b-9b52-1f6d7a4c8e11/edit")).toBe(true)
  })

  it("공개 경로는 보호하지 않는다", () => {
    for (const path of ["/", "/posts/abc", "/u/ray", "/login", "/posts/newsletter", "/settingsx"]) {
      expect(isProtectedPath(path)).toBe(false)
    }
  })
})

describe("isGuestOnlyPath", () => {
  it("로그인/가입/비밀번호 찾기", () => {
    for (const path of ["/login", "/signup", "/forgot-password"]) expect(isGuestOnlyPath(path)).toBe(true)
  })
  it("재설정 화면은 로그인 상태에서 써야 하므로 제외", () => {
    expect(isGuestOnlyPath("/reset-password")).toBe(false)
  })
})
