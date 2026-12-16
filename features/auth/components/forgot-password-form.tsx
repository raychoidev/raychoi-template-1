"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { FormError } from "@/components/ui/form-error"
import { Input } from "@/components/ui/input"
import { useAction } from "@/hooks/use-action"
import { requestPasswordReset } from "../actions"

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState(false)
  const { run, isPending, error, fieldErrors } = useAction(requestPasswordReset)

  if (sent) {
    return (
      <p className="text-sm text-muted-foreground">
        가입된 이메일이라면 재설정 링크를 보냈습니다. 메일함을 확인해 주세요. 메일이 오지 않으면 스팸함도 확인해 주세요.
      </p>
    )
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        run({ email }, () => setSent(true))
      }}
    >
      <FormError message={error} />
      <Field label="가입한 이메일" htmlFor="email" errors={fieldErrors.email}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </Field>
      <Button type="submit" className="w-full" disabled={isPending}>
        재설정 메일 보내기
      </Button>
      <p className="text-center text-sm">
        <Link href="/login" className="text-muted-foreground underline underline-offset-4">
          로그인으로 돌아가기
        </Link>
      </p>
    </form>
  )
}
