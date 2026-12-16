import "server-only"
import { unstable_rethrow } from "next/navigation"
import { z } from "zod"
import { getViewer } from "@/lib/auth/session"
import type { ActionResult } from "@/lib/action-result"
import type { Viewer } from "@/lib/auth/viewer"

/**
 * Server Action 공통 래퍼 — 인증 확인 → 입력 검증(zod) → 실행 → 에러를 결과 값으로 변환.
 * Server Action은 누구나 호출할 수 있는 공개 POST 엔드포인트이므로, 모든 쓰기 액션은 반드시 이 래퍼를 거친다.
 *
 *   export const createPost = userAction(postInputSchema, async ({ input, user }) => { ... })
 *
 * - publicAction: 로그인 불필요 (user는 Viewer | null)
 * - userAction:   로그인 필요  (user는 Viewer)
 * - adminAction:  관리자 필요  (user는 Viewer)
 * 미들웨어 체인·rate limit 등이 필요해지면 next-safe-action 같은 표준 라이브러리로 교체를 검토한다.
 */

/** 사용자에게 그대로 보여줘도 되는 "예상된" 실패(권한 없음, 대상 없음 등). 그 외 에러는 일반 메시지로 가린다. */
export class ActionError extends Error {}

const GENERIC_ERROR = "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요."

type Handler<S extends z.ZodType, U, R> = (args: { input: z.output<S>; user: U }) => Promise<R>

function createActionFactory<U>(resolveUser: () => Promise<U>) {
  return <S extends z.ZodType, R>(schema: S, handler: Handler<S, U, R>) =>
    async (raw: z.input<S>): Promise<ActionResult<R>> => {
      try {
        const user = await resolveUser() // 인증을 입력 검증보다 먼저 — 비로그인자에게 스키마 정보를 흘리지 않는다.
        const parsed = schema.safeParse(raw)
        if (!parsed.success) {
          return { ok: false, error: "입력값을 확인해 주세요.", fieldErrors: z.flattenError(parsed.error).fieldErrors }
        }
        return { ok: true, data: await handler({ input: parsed.data, user }) }
      } catch (error) {
        unstable_rethrow(error) // redirect()/notFound() 등 Next 내부 제어 흐름은 그대로 통과시킨다.
        if (error instanceof ActionError) return { ok: false, error: error.message }
        console.error("[action]", error)
        return { ok: false, error: GENERIC_ERROR }
      }
    }
}

async function resolveUser(): Promise<Viewer> {
  const viewer = await getViewer()
  if (!viewer) throw new ActionError("로그인이 필요합니다.")
  return viewer
}

async function resolveAdmin(): Promise<Viewer> {
  const viewer = await resolveUser()
  if (viewer.role !== "admin") throw new ActionError("권한이 없습니다.")
  return viewer
}

export const publicAction = createActionFactory(getViewer)
export const userAction = createActionFactory(resolveUser)
export const adminAction = createActionFactory(resolveAdmin)

/** 작성자 본인 또는 관리자만 수정·삭제할 수 있다. */
export function assertOwnerOrAdmin(user: Viewer, ownerId: string) {
  if (user.id !== ownerId && user.role !== "admin") throw new ActionError("권한이 없습니다.")
}
