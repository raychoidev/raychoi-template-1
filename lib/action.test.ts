import { afterEach, describe, expect, it, vi } from "vitest"
import { z } from "zod"
import { redirect } from "next/navigation"
import { setViewer } from "@/tests/viewer-state"
import type { Viewer } from "@/lib/auth/viewer"
import { ActionError, adminAction, assertOwnerOrAdmin, publicAction, userAction } from "./action"

const user: Viewer = { id: "u1", handle: "ray", displayName: null, avatarUrl: null, role: "user" }
const admin: Viewer = { ...user, id: "a1", role: "admin" }
const schema = z.object({ n: z.number().int().min(1) })

afterEach(() => {
  setViewer(null)
  vi.restoreAllMocks()
})

describe("userAction", () => {
  const action = userAction(schema, async ({ input, user }) => ({ n: input.n, by: user.id }))

  it("비로그인은 입력 검증보다 먼저 거부한다(스키마 정보를 흘리지 않음)", async () => {
    expect(await action({ n: 0 })).toEqual({ ok: false, error: "로그인이 필요합니다." })
  })

  it("로그인 + 유효한 입력 → 핸들러 결과", async () => {
    setViewer(user)
    expect(await action({ n: 2 })).toEqual({ ok: true, data: { n: 2, by: "u1" } })
  })

  it("잘못된 입력 → 필드 에러", async () => {
    setViewer(user)
    const result = await action({ n: 0 })
    expect(result).toMatchObject({ ok: false, fieldErrors: { n: expect.any(Array) } })
  })

  it("신뢰할 수 없는 클라이언트 입력(타입 위반, 추가 필드)도 안전하게 처리한다", async () => {
    setViewer(user)
    expect((await action({ n: "1" } as never)).ok).toBe(false)
    expect((await action(null as never)).ok).toBe(false)
    expect(await action({ n: 1, role: "admin" } as never)).toEqual({ ok: true, data: { n: 1, by: "u1" } })
  })
})

describe("에러 처리", () => {
  it("ActionError 메시지는 그대로 전달한다", async () => {
    setViewer(user)
    const action = userAction(schema, async () => {
      throw new ActionError("이미 처리됨")
    })
    expect(await action({ n: 1 })).toEqual({ ok: false, error: "이미 처리됨" })
  })

  it("예상 밖 예외는 내부 정보를 가리고 서버에만 기록한다", async () => {
    setViewer(user)
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})
    const action = userAction(schema, async () => {
      throw new Error("connection to 10.0.0.5 refused: password=hunter2")
    })
    const result = await action({ n: 1 })
    expect(result).toMatchObject({ ok: false })
    expect(JSON.stringify(result)).not.toContain("hunter2")
    expect(spy).toHaveBeenCalled()
  })

  it("redirect()는 결과로 바꾸지 않고 그대로 전파한다", async () => {
    setViewer(user)
    const action = userAction(schema, async () => redirect("/done"))
    await expect(action({ n: 1 })).rejects.toMatchObject({ message: "NEXT_REDIRECT" })
  })
})

describe("adminAction", () => {
  const action = adminAction(schema, async () => "ok")

  it("일반 사용자와 비로그인은 거부", async () => {
    setViewer(user)
    expect(await action({ n: 1 })).toEqual({ ok: false, error: "권한이 없습니다." })
    setViewer(null)
    expect(await action({ n: 1 })).toEqual({ ok: false, error: "로그인이 필요합니다." })
  })

  it("관리자는 통과", async () => {
    setViewer(admin)
    expect(await action({ n: 1 })).toEqual({ ok: true, data: "ok" })
  })
})

describe("publicAction", () => {
  it("비로그인도 실행되고 user는 null", async () => {
    const action = publicAction(schema, async ({ user }) => user)
    expect(await action({ n: 1 })).toEqual({ ok: true, data: null })
  })
})

describe("assertOwnerOrAdmin", () => {
  it("작성자와 관리자만 통과", () => {
    expect(() => assertOwnerOrAdmin(user, "u1")).not.toThrow()
    expect(() => assertOwnerOrAdmin(admin, "u1")).not.toThrow()
    expect(() => assertOwnerOrAdmin(user, "someone-else")).toThrow(ActionError)
  })
})
