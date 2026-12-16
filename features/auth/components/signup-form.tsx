"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { FormError } from "@/components/ui/form-error"
import { Input } from "@/components/ui/input"
import { useAction } from "@/hooks/use-action"
import { signUpWithPassword } from "../actions"
import { GoogleButton } from "./google-button"

export function SignupForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [sentTo, setSentTo] = useState<string | null>(null)
  const { run, isPending, error, fieldErrors } = useAction(signUpWithPassword)

  if (sentTo) {
    return (
      <div className="space-y-2 text-center">
        <h2 className="text-lg font-semibold">이메일을 확인해 주세요</h2>
        <p className="text-sm text-muted-foreground">
          <strong className="text-foreground">{sentTo}</strong>로 인증 메일을 보냈습니다. 메일의 링크를 누르면 가입이
          완료됩니다.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          run({ email, password, confirmPassword }, () => setSentTo(email))
        }}
      >
        <FormError message={error} />
        <Field label="이메일" htmlFor="email" errors={fieldErrors.email}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="비밀번호 (8자 이상)" htmlFor="password" errors={fieldErrors.password}>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <Field label="비밀번호 확인" htmlFor="confirmPassword" errors={fieldErrors.confirmPassword}>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </Field>
        <Button type="submit" className="w-full" disabled={isPending}>
          가입하기
        </Button>
      </form>
      <GoogleButton />
      <p className="text-center text-sm text-muted-foreground">
        이미 계정이 있으신가요?{" "}
        <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
          로그인
        </Link>
      </p>
    </div>
  )
}
