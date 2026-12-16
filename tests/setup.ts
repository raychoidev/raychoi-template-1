import { vi } from "vitest"

// DB 통합 테스트: @/db가 읽는 DATABASE_URL을 테스트 DB로 지정한다.
// TEST_DATABASE_URL이 없으면 통합 테스트는 skip되지만 @/db import는 평가되므로, 연결하지 않는 자리표시 값을 둔다(postgres-js는 지연 연결).
process.env.DATABASE_URL = process.env.TEST_DATABASE_URL ?? "postgres://unused:unused@localhost:1/unused"

// Next 런타임 밖에서 동작하도록 Next 전용 API를 대체한다.
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }))

vi.mock("next/navigation", () => {
  class RedirectSignal extends Error {
    constructor(public url: string) {
      super("NEXT_REDIRECT")
    }
  }
  return {
    redirect: (url: string) => {
      throw new RedirectSignal(url)
    },
    // 실제 unstable_rethrow처럼 Next 제어 흐름 에러만 다시 던진다.
    unstable_rethrow: (error: unknown) => {
      if (error instanceof RedirectSignal) throw error
    },
  }
})

// 세션 조회를 테스트가 제어하는 값으로 대체한다. (실제 Supabase 호출 없음)
vi.mock("@/lib/auth/session", async () => {
  const state = await import("./viewer-state")
  return { getViewer: async () => state.currentViewer() }
})
