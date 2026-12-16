"use client"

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
      const result = await action(input)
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
