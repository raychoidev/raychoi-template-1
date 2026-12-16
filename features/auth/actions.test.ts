import { beforeEach, describe, expect, it, vi } from "vitest"

// Supabase 클라이언트를 대체한다. 이 파일은 "우리 코드가 Supabase 응답을 어떻게 다루는가"만 검증한다.
const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signInWithOAuth: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  signOut: vi.fn(),
}))
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth }) }))

import { setViewer } from "@/tests/viewer-state"
import {
  requestPasswordReset,
  signInWithGoogle,
  signInWithPassword,
  signUpWithPassword,
  updatePassword,
} from "./actions"

const redirectOf = async (run: () => Promise<unknown>) => {
  try {
    await run()
  } catch (error) {
    if (error instanceof Error && error.message === "NEXT_REDIRECT") return (error as Error & { url: string }).url
    throw error
  }
  return null
}

beforeEach(() => {
  vi.clearAllMocks()
  setViewer(null)
})

describe("signInWithPassword", () => {
  const input = { email: "a@example.com", password: "password123" }

  it("성공하면 next 경로로 이동한다", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: null })
    expect(await redirectOf(() => signInWithPassword({ ...input, next: "/posts/new" }))).toBe("/posts/new")
  })

  it("외부 주소로의 next는 무시하고 홈으로 보낸다(오픈 리다이렉트 방지)", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: null })
    expect(await redirectOf(() => signInWithPassword({ ...input, next: "https://evil.com" }))).toBe("/")
    expect(await redirectOf(() => signInWithPassword({ ...input, next: "//evil.com" }))).toBe("/")
  })

  it("틀린 자격증명은 계정 존재 여부를 알 수 없는 동일한 메시지", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { code: "invalid_credentials" } })
    expect(await signInWithPassword(input)).toEqual({ ok: false, error: "이메일 또는 비밀번호가 올바르지 않습니다." })
  })

  it("이메일 미인증은 별도 안내", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { code: "email_not_confirmed" } })
    expect(await signInWithPassword(input)).toEqual({ ok: false, error: "이메일 인증을 먼저 완료해 주세요." })
  })
})

describe("signUpWithPassword", () => {
  const input = { email: "a@example.com", password: "password123", confirmPassword: "password123" }

  it("이메일 인증이 켜져 있으면(세션 없음) 안내 상태를 돌려준다", async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: null })
    expect(await signUpWithPassword(input)).toEqual({ ok: true, data: { needsEmailConfirmation: true } })
  })

  it("이메일 인증이 꺼져 있으면(세션 있음) 홈으로 이동한다", async () => {
    auth.signUp.mockResolvedValue({ data: { session: { access_token: "t" } }, error: null })
    expect(await redirectOf(() => signUpWithPassword(input))).toBe("/")
  })

  it("Supabase 오류의 상세 메시지는 노출하지 않는다", async () => {
    auth.signUp.mockResolvedValue({ data: { session: null }, error: { message: "User already registered" } })
    const result = await signUpWithPassword(input)
    expect(JSON.stringify(result)).not.toContain("already registered")
  })

  it("비밀번호 불일치는 호출 전에 막는다", async () => {
    const result = await signUpWithPassword({ ...input, confirmPassword: "different1" })
    expect(result).toMatchObject({ ok: false })
    expect(auth.signUp).not.toHaveBeenCalled()
  })
})

describe("signInWithGoogle", () => {
  it("OAuth URL로 이동하고, 콜백에 안전한 next를 싣는다", async () => {
    auth.signInWithOAuth.mockResolvedValue({ data: { url: "https://accounts.google.com/x" }, error: null })
    expect(await redirectOf(() => signInWithGoogle({ next: "/settings" }))).toBe("https://accounts.google.com/x")
    expect(auth.signInWithOAuth.mock.calls[0]![0].options.redirectTo).toContain("next=%2Fsettings")
  })
})

describe("비밀번호 재설정", () => {
  it("메일 발송은 가입 여부와 무관하게 성공으로 응답한다", async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: null })
    expect((await requestPasswordReset({ email: "nobody@example.com" })).ok).toBe(true)
    expect(auth.resetPasswordForEmail.mock.calls[0]![1].redirectTo).toContain("/auth/callback?next=%2Freset-password")
  })

  it("발송 한도 초과만 알린다", async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: { code: "over_email_send_rate_limit" } })
    expect(await requestPasswordReset({ email: "a@example.com" })).toMatchObject({ ok: false })
  })

  it("비밀번호 변경은 로그인 상태에서만", async () => {
    expect(await updatePassword({ password: "newpassword1", confirmPassword: "newpassword1" })).toEqual({
      ok: false,
      error: "로그인이 필요합니다.",
    })
    expect(auth.updateUser).not.toHaveBeenCalled()
  })

  it("로그인 상태에서 변경하면 홈으로 이동", async () => {
    setViewer({ id: "u1", handle: "ray", displayName: null, avatarUrl: null, role: "user" })
    auth.updateUser.mockResolvedValue({ error: null })
    expect(await redirectOf(() => updatePassword({ password: "newpassword1", confirmPassword: "newpassword1" }))).toBe(
      "/",
    )
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "newpassword1" })
  })
})
