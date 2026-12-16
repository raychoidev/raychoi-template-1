"use client"

import { unstable_rethrow } from "next/navigation"
import { useState, useTransition } from "react"
import type { ActionResult } from "@/lib/action-result"

/**
 * Server Action 호출 상태(pending/에러/필드 에러)를 관리한다.
 * redirect()하는 액션은 성공 시 페이지가 이동하므로 onSuccess가 필요 없다.
 */
export function useAction<I, R>(action: (input: I) => Promise<ActionResult<R>>) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[] | undefined>>({})

  function run(input: I, onSuccess?: (data: R) => void) {
    startTransition(async () => {
      let result: ActionResult<R>
      try {
        result = await action(input)
      } catch (caught) {
        unstable_rethrow(caught) // redirect 등 Next 제어 흐름은 그대로 통과
        // 네트워크 단절 등 호출 자체가 실패한 경우. 에러 화면 대신 폼 안에 안내한다.
        setError("네트워크 오류로 요청을 보내지 못했습니다. 연결을 확인하고 다시 시도해 주세요.")
        return
      }
      if (result.ok) {
        setError(null)
        setFieldErrors({})
        onSuccess?.(result.data)
      } else {
        setError(result.error)
        setFieldErrors(result.fieldErrors ?? {})
      }
    })
  }

  return { run, isPending, error, fieldErrors }
}
